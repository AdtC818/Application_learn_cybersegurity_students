import * as fs from 'node:fs';
import * as path from 'node:path';
import { AnalizarCodigo } from '../src/application/casos-uso/AnalizarCodigo';
import { RegistroDetectores } from '../src/application/servicios/RegistroDetectores';
import type { Analisis } from '../src/domain/entities/Analisis';
import type { TipoVulnerabilidad } from '../src/domain/entities/Hallazgo';
import { ErrorParseo } from '../src/domain/ports/ParserCodigo';
import type { RepositorioAnalisis } from '../src/domain/ports/RepositorioAnalisis';
import { BabelParserAdapter } from '../src/infrastructure/parsers/BabelParserAdapter';
import { compararConBaseline } from './baseline';
import {
  calcularMetricas,
  clasificarCaso,
  contarResultados,
  intervaloWilson,
  sumarConteos,
  type Conteo,
  type Esperado,
  type Intervalo,
  type Metricas,
  type ResultadoCaso,
} from './metricas';

// Benchmark runner. Each case in casos/<TIPO>/ is read as plain text and analyzed with the
// same use case the API uses. Cases are never required, imported or run.
// Options: --comprobar fails if the results are worse than baseline.json.
//          --actualizar-baseline saves the current counts as the new baseline.

const CARPETA_CASOS = path.join(__dirname, 'casos');
const ARCHIVO_RESULTADOS = path.join(__dirname, 'resultados.json');
const ARCHIVO_BASELINE = path.join(__dirname, 'baseline.json');
const PATRON_NOMBRE = /^(\d{2})-(vulnerable|seguro)\.js$/;
const PREFIJO_CASO = '// caso:';
const PREFIJO_LIMITACION = '// limitacion:';
const OPCIONES_VALIDAS = ['--comprobar', '--actualizar-baseline'];

interface CasoEvaluado {
  categoria: TipoVulnerabilidad;
  archivo: string;
  esperado: Esperado;
  descripcion: string;
  limitacion: string | null;
  tiposEncontrados: TipoVulnerabilidad[];
  resultado: ResultadoCaso;
}

interface Intervalos {
  precision: Intervalo | null;
  recall: Intervalo | null;
}

/** Repository that refuses to save: the benchmark never uses a database. */
class RepositorioSinPersistencia implements RepositorioAnalisis {
  async guardar(): Promise<Analisis> {
    throw new Error('El banco de pruebas no guarda análisis.');
  }

  async buscarPorId(): Promise<Analisis | null> {
    return null;
  }

  async listarRecientes(): Promise<Analisis[]> {
    return [];
  }
}

function esTipoValido(nombre: string, tipos: readonly TipoVulnerabilidad[]): nombre is TipoVulnerabilidad {
  return (tipos as readonly string[]).includes(nombre);
}

/** casos/ must have exactly one folder per detector type, and nothing else. */
function comprobarCarpetas(tipos: readonly TipoVulnerabilidad[]): void {
  if (!fs.existsSync(CARPETA_CASOS)) {
    throw new Error(`No existe la carpeta de casos: ${CARPETA_CASOS}`);
  }
  const entradas = fs.readdirSync(CARPETA_CASOS, { withFileTypes: true });
  for (const entrada of entradas) {
    if (!entrada.isDirectory() || !esTipoValido(entrada.name, tipos)) {
      throw new Error(`casos/${entrada.name} no es una carpeta de un tipo de vulnerabilidad.`);
    }
  }
  const faltantes = tipos.filter((tipo) => !entradas.some((entrada) => entrada.name === tipo));
  if (faltantes.length > 0) {
    throw new Error(`Faltan carpetas de casos para: ${faltantes.join(', ')}`);
  }
}

/** Reads the header: "// caso:" on line 1 and, optionally, "// limitacion:" on line 2. */
function leerEncabezado(
  lineas: readonly string[],
  ruta: string,
): { descripcion: string; limitacion: string | null } {
  const primera = (lineas[0] ?? '').trim();
  const descripcion = primera.startsWith(PREFIJO_CASO) ? primera.slice(PREFIJO_CASO.length).trim() : '';
  if (descripcion === '') {
    throw new Error(`${ruta}: la primera línea debe ser "${PREFIJO_CASO} <descripción corta>".`);
  }
  const segunda = (lineas[1] ?? '').trim();
  if (!segunda.startsWith(PREFIJO_LIMITACION)) {
    return { descripcion, limitacion: null };
  }
  const limitacion = segunda.slice(PREFIJO_LIMITACION.length).trim();
  if (limitacion === '') {
    throw new Error(`${ruta}: la línea "${PREFIJO_LIMITACION}" debe explicar por qué.`);
  }
  return { descripcion, limitacion };
}

/** Blanks the header lines so they cannot trigger a detector. Line numbers stay the same. */
function quitarEncabezado(lineas: readonly string[], conLimitacion: boolean): string {
  const codigo = [...lineas];
  codigo[0] = '';
  if (conLimitacion) {
    codigo[1] = '';
  }
  return codigo.join('\n');
}

async function evaluarCategoria(
  categoria: TipoVulnerabilidad,
  casoUso: AnalizarCodigo,
): Promise<CasoEvaluado[]> {
  const carpeta = path.join(CARPETA_CASOS, categoria);
  const archivos = fs.readdirSync(carpeta).sort();
  if (archivos.length === 0) {
    throw new Error(`casos/${categoria} no tiene casos.`);
  }

  const numerosUsados = new Set<string>();
  const evaluados: CasoEvaluado[] = [];
  for (const archivo of archivos) {
    const ruta = `${categoria}/${archivo}`;
    const coincidencia = PATRON_NOMBRE.exec(archivo);
    if (!coincidencia) {
      throw new Error(`${ruta}: el nombre debe ser NN-vulnerable.js o NN-seguro.js.`);
    }
    const [, numero, tipoDeCaso] = coincidencia;
    if (numerosUsados.has(numero)) {
      throw new Error(`${ruta}: el número ${numero} está repetido en ${categoria}.`);
    }
    numerosUsados.add(numero);
    const esperado: Esperado = tipoDeCaso === 'vulnerable' ? 'vulnerable' : 'seguro';

    // The case is only read as text here. It is never required, imported or run.
    const lineas = fs.readFileSync(path.join(carpeta, archivo), 'utf8').split(/\r?\n/);
    const { descripcion, limitacion } = leerEncabezado(lineas, ruta);
    const codigoFuente = quitarEncabezado(lineas, limitacion !== null);

    let analisis: Analisis;
    try {
      analisis = await casoUso.ejecutar({ codigoFuente, nombreArchivo: ruta, guardarEnHistorial: false });
    } catch (error) {
      if (error instanceof ErrorParseo) {
        const detalle = error.causaOriginal instanceof Error ? `: ${error.causaOriginal.message}` : '';
        throw new Error(`${ruta} tiene un error de sintaxis${detalle}`);
      }
      const mensaje = error instanceof Error ? error.message : String(error);
      throw new Error(`${ruta}: error inesperado al analizar (${mensaje})`);
    }

    const tiposEncontrados = [...new Set(analisis.hallazgos.map((hallazgo) => hallazgo.tipo))];
    evaluados.push({
      categoria,
      archivo,
      esperado,
      descripcion,
      limitacion,
      tiposEncontrados,
      resultado: clasificarCaso(categoria, esperado, tiposEncontrados),
    });
  }
  return evaluados;
}

function porcentaje(valor: number | null): string {
  return valor === null ? 'n/a' : `${(valor * 100).toFixed(1)} %`;
}

function textoIntervalo(intervalo: Intervalo | null): string {
  return intervalo === null ? 'n/a' : `${porcentaje(intervalo.inferior)} a ${porcentaje(intervalo.superior)}`;
}

function fila(nombre: string, columnas: readonly string[], tasas: readonly string[]): string {
  return (
    nombre.padEnd(26) +
    columnas.map((columna) => columna.padStart(4)).join('') +
    tasas.map((tasa) => tasa.padStart(11)).join('')
  );
}

function filaDeMetricas(nombre: string, metricas: Metricas): string {
  return fila(
    nombre,
    [metricas.vp, metricas.fn, metricas.fp, metricas.vn].map(String),
    [metricas.precision, metricas.recall, metricas.f1].map(porcentaje),
  );
}

function imprimir(
  casos: readonly CasoEvaluado[],
  porCategoria: ReadonlyMap<TipoVulnerabilidad, Metricas>,
  total: Metricas,
  intervalos: Intervalos,
): void {
  const encabezado = fila('Categoría', ['VP', 'FN', 'FP', 'VN'], ['Precisión', 'Recall', 'F1']);
  console.log(`\nBanco de pruebas: ${casos.length} casos en ${porCategoria.size} categorías\n`);
  console.log(encabezado);
  console.log('-'.repeat(encabezado.length));
  for (const [categoria, metricas] of porCategoria) {
    console.log(filaDeMetricas(categoria, metricas));
  }
  console.log('-'.repeat(encabezado.length));
  console.log(filaDeMetricas('TOTAL', total));

  console.log(`\nPrecisión total: ${porcentaje(total.precision)} (IC 95 %: ${textoIntervalo(intervalos.precision)})`);
  console.log(`Recall total: ${porcentaje(total.recall)} (IC 95 %: ${textoIntervalo(intervalos.recall)})`);
  console.log(`Casos vulnerables: ${total.vp + total.fn} (VP + FN), casos seguros: ${total.vn + total.fp} (VN + FP)`);

  const fallos = casos.filter((caso) => caso.resultado === 'FN' || caso.resultado === 'FP');
  console.log(`\nFallos (${fallos.length}):`);
  if (fallos.length === 0) {
    console.log('  ninguno');
  }
  for (const caso of fallos) {
    const marca = caso.limitacion !== null ? ' [limitación marcada]' : '';
    const salto = caso.tiposEncontrados.length > 0 ? ` (saltó: ${caso.tiposEncontrados.join(', ')})` : '';
    console.log(`  ${caso.resultado}  ${caso.categoria}/${caso.archivo}${marca}: ${caso.descripcion}${salto}`);
  }

  const marcadosPeroDetectados = casos.filter((caso) => caso.limitacion !== null && caso.resultado === 'VP');
  if (marcadosPeroDetectados.length > 0) {
    const lista = marcadosPeroDetectados.map((caso) => `${caso.categoria}/${caso.archivo}`).join(', ');
    console.log(`\nMarcados como limitación, pero detectados: ${lista}`);
  }
}

function soloConteos(porCategoria: ReadonlyMap<TipoVulnerabilidad, Metricas>): Record<string, Conteo> {
  return Object.fromEntries(
    [...porCategoria].map(([categoria, m]) => [categoria, { vp: m.vp, fn: m.fn, fp: m.fp, vn: m.vn }]),
  );
}

function esConteo(valor: unknown): valor is Conteo {
  if (typeof valor !== 'object' || valor === null) {
    return false;
  }
  const campos = valor as Record<string, unknown>;
  return ['vp', 'fn', 'fp', 'vn'].every((campo) => Number.isInteger(campos[campo]));
}

function leerBaseline(): Record<string, Conteo> {
  if (!fs.existsSync(ARCHIVO_BASELINE)) {
    throw new Error(
      'No existe benchmark/baseline.json. Créalo con: npm run benchmark --workspace=backend -- --actualizar-baseline',
    );
  }
  const datos: unknown = JSON.parse(fs.readFileSync(ARCHIVO_BASELINE, 'utf8'));
  const categorias = typeof datos === 'object' && datos !== null ? (datos as { categorias?: unknown }).categorias : undefined;
  if (typeof categorias !== 'object' || categorias === null) {
    throw new Error('baseline.json no tiene el formato esperado: { "categorias": { ... } }');
  }
  const entradas = Object.entries(categorias as Record<string, unknown>).map(([categoria, conteo]): [string, Conteo] => {
    if (!esConteo(conteo)) {
      throw new Error(`baseline.json: la categoría ${categoria} debe tener vp, fn, fp y vn enteros.`);
    }
    return [categoria, conteo];
  });
  return Object.fromEntries(entradas);
}

function guardarBaseline(porCategoria: ReadonlyMap<TipoVulnerabilidad, Metricas>): void {
  const contenido = { categorias: soloConteos(porCategoria) };
  fs.writeFileSync(ARCHIVO_BASELINE, `${JSON.stringify(contenido, null, 2)}\n`, 'utf8');
  console.log(`\nBaseline actualizado en ${path.relative(process.cwd(), ARCHIVO_BASELINE)}`);
}

/** Returns false when there is at least one regression. Improvements are only printed. */
function comprobarContraBaseline(porCategoria: ReadonlyMap<TipoVulnerabilidad, Metricas>): boolean {
  const { regresiones, mejoras } = compararConBaseline(soloConteos(porCategoria), leerBaseline());
  if (mejoras.length > 0) {
    console.log('\nMejoras respecto al baseline (el baseline no se cambia solo):');
    for (const mejora of mejoras) {
      console.log(`  ${mejora}`);
    }
  }
  if (regresiones.length > 0) {
    console.error('\nRegresiones respecto al baseline:');
    for (const regresion of regresiones) {
      console.error(`  ${regresion}`);
    }
    return false;
  }
  console.log('\nSin regresiones respecto al baseline.');
  return true;
}

function leerOpciones(): Set<string> {
  const opciones = new Set(process.argv.slice(2));
  const desconocidas = [...opciones].filter((opcion) => !OPCIONES_VALIDAS.includes(opcion));
  if (desconocidas.length > 0) {
    throw new Error(`Opción desconocida: ${desconocidas.join(', ')}. Usa ${OPCIONES_VALIDAS.join(' o ')}.`);
  }
  if (opciones.size > 1) {
    throw new Error('Usa --comprobar o --actualizar-baseline, no las dos a la vez.');
  }
  return opciones;
}

async function main(): Promise<void> {
  const opciones = leerOpciones();
  const detectores = RegistroDetectores.obtenerInstancia().obtenerTodos();
  const tipos = detectores.map((detector) => detector.tipo);
  comprobarCarpetas(tipos);

  const casoUso = new AnalizarCodigo(new BabelParserAdapter(), detectores, new RepositorioSinPersistencia());
  const casos: CasoEvaluado[] = [];
  const porCategoria = new Map<TipoVulnerabilidad, Metricas>();
  for (const categoria of tipos) {
    const evaluados = await evaluarCategoria(categoria, casoUso);
    casos.push(...evaluados);
    porCategoria.set(categoria, calcularMetricas(contarResultados(evaluados.map((caso) => caso.resultado))));
  }
  const total = calcularMetricas(sumarConteos([...porCategoria.values()]));
  const intervalos: Intervalos = {
    precision: intervaloWilson(total.vp, total.vp + total.fp),
    recall: intervaloWilson(total.vp, total.vp + total.fn),
  };

  imprimir(casos, porCategoria, total, intervalos);

  const resultados = {
    totales: { ...total, intervalos95: intervalos },
    categorias: Object.fromEntries(porCategoria),
    casos,
  };
  fs.writeFileSync(ARCHIVO_RESULTADOS, `${JSON.stringify(resultados, null, 2)}\n`, 'utf8');
  console.log(`\nResultados guardados en ${path.relative(process.cwd(), ARCHIVO_RESULTADOS)}`);

  if (opciones.has('--actualizar-baseline')) {
    guardarBaseline(porCategoria);
  }
  if (opciones.has('--comprobar') && !comprobarContraBaseline(porCategoria)) {
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  const mensaje = error instanceof Error ? error.message : String(error);
  console.error(`\nEl banco de pruebas no pudo terminar: ${mensaje}`);
  process.exitCode = 1;
});

import * as fs from 'node:fs';
import * as path from 'node:path';
import { AnalizarCodigo } from '../src/application/casos-uso/AnalizarCodigo';
import { RegistroDetectores } from '../src/application/servicios/RegistroDetectores';
import type { Analisis } from '../src/domain/entities/Analisis';
import type { TipoVulnerabilidad } from '../src/domain/entities/Hallazgo';
import { ErrorParseo } from '../src/domain/ports/ParserCodigo';
import type { RepositorioAnalisis } from '../src/domain/ports/RepositorioAnalisis';
import { BabelParserAdapter } from '../src/infrastructure/parsers/BabelParserAdapter';
import {
  calcularMetricas,
  clasificarCaso,
  contarResultados,
  sumarConteos,
  type Esperado,
  type Metricas,
  type ResultadoCaso,
} from './metricas';

/**
 * Benchmark runner.
 *
 * Reads every case in benchmark/casos/<TIPO>/ as plain TEXT, analyzes it with the
 * same use case the API uses (the Babel parser + the 12 registered detectors) and
 * prints VP, FN, FP, VN, precision, recall and F1 per category and in total.
 *
 * The cases are vulnerable code on purpose: they are never required, imported
 * or evaluated. They are only parsed into an AST. No database is used.
 */

const CARPETA_CASOS = path.join(__dirname, 'casos');
const ARCHIVO_RESULTADOS = path.join(__dirname, 'resultados.json');
const PATRON_NOMBRE = /^(\d{2})-(vulnerable|seguro)\.js$/;
const PREFIJO_CASO = '// caso:';
const PREFIJO_LIMITACION = '// limitacion:';

interface CasoEvaluado {
  categoria: TipoVulnerabilidad;
  archivo: string;
  esperado: Esperado;
  descripcion: string;
  limitacion: string | null;
  tiposEncontrados: TipoVulnerabilidad[];
  resultado: ResultadoCaso;
}

/** Repository that refuses to save: the benchmark never touches a database. */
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

/** casos/ must hold exactly one folder per detector type, and nothing else. */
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

/** Reads the header: `// caso:` on line 1 and, optionally, `// limitacion:` on line 2. */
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

/**
 * Blanks the header lines without removing them: the labels cannot trigger
 * a detector, and the line numbers of the code stay the same.
 */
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

    // Read as TEXT only: the case is never required, imported or evaluated.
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
  console.log(
    `\nCasos vulnerables: ${total.vp + total.fn} (VP + FN) · casos seguros: ${total.vn + total.fp} (VN + FP)`,
  );

  const fallos = casos.filter((caso) => caso.resultado === 'FN' || caso.resultado === 'FP');
  console.log(`\nFallos (${fallos.length}):`);
  if (fallos.length === 0) {
    console.log('  ninguno');
  }
  for (const caso of fallos) {
    const marca = caso.limitacion !== null ? ' [limitación marcada]' : '';
    const salto = caso.tiposEncontrados.length > 0 ? ` | saltó: ${caso.tiposEncontrados.join(', ')}` : '';
    console.log(`  ${caso.resultado}  ${caso.categoria}/${caso.archivo}${marca} — ${caso.descripcion}${salto}`);
  }

  const marcadosPeroDetectados = casos.filter((caso) => caso.limitacion !== null && caso.resultado === 'VP');
  if (marcadosPeroDetectados.length > 0) {
    const lista = marcadosPeroDetectados.map((caso) => `${caso.categoria}/${caso.archivo}`).join(', ');
    console.log(`\nMarcados como limitación, pero detectados: ${lista}`);
  }
}

async function main(): Promise<void> {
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

  imprimir(casos, porCategoria, total);

  const resultados = { totales: total, categorias: Object.fromEntries(porCategoria), casos };
  fs.writeFileSync(ARCHIVO_RESULTADOS, `${JSON.stringify(resultados, null, 2)}\n`, 'utf8');
  console.log(`\nResultados guardados en ${path.relative(process.cwd(), ARCHIVO_RESULTADOS)}`);
}

main().catch((error: unknown) => {
  const mensaje = error instanceof Error ? error.message : String(error);
  console.error(`\nEl banco de pruebas no pudo terminar: ${mensaje}`);
  process.exitCode = 1;
});

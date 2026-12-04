import type { TipoVulnerabilidad } from '../src/domain/entities/Hallazgo';

/**
 * Benchmark metrics (pure logic).
 *
 * No file access and no console output here, so the rules can be tested
 * with invented numbers (see tests/benchmark/metricas.test.ts).
 */

/** What a case should be, taken from its file name (NN-vulnerable.js or NN-seguro.js). */
export type Esperado = 'vulnerable' | 'seguro';

/** Outcome of one case: true positive, false negative, false positive or true negative. */
export type ResultadoCaso = 'VP' | 'FN' | 'FP' | 'VN';

export interface Conteo {
  vp: number;
  fn: number;
  fp: number;
  vn: number;
}

/** Counts plus the derived metrics. A metric is `null` when it is not defined (division by zero). */
export interface Metricas extends Conteo {
  precision: number | null;
  recall: number | null;
  f1: number | null;
}

const CLAVE_DE_RESULTADO: Record<ResultadoCaso, keyof Conteo> = {
  VP: 'vp',
  FN: 'fn',
  FP: 'fp',
  VN: 'vn',
};

/**
 * Applies the benchmark rule to one case:
 * - a vulnerable case is a VP if at least one finding has the case's own category, otherwise a FN;
 * - a safe case is a VN only if it produced no findings of any type, otherwise a FP.
 */
export function clasificarCaso(
  categoria: TipoVulnerabilidad,
  esperado: Esperado,
  tiposEncontrados: readonly TipoVulnerabilidad[],
): ResultadoCaso {
  if (esperado === 'vulnerable') {
    return tiposEncontrados.includes(categoria) ? 'VP' : 'FN';
  }
  return tiposEncontrados.length === 0 ? 'VN' : 'FP';
}

/** Counts how many cases ended in each outcome. */
export function contarResultados(resultados: readonly ResultadoCaso[]): Conteo {
  const conteo: Conteo = { vp: 0, fn: 0, fp: 0, vn: 0 };
  for (const resultado of resultados) {
    conteo[CLAVE_DE_RESULTADO[resultado]] += 1;
  }
  return conteo;
}

/** Adds up several counts. Used for the TOTAL row (all cases together). */
export function sumarConteos(conteos: readonly Conteo[]): Conteo {
  return conteos.reduce<Conteo>(
    (total, c) => ({
      vp: total.vp + c.vp,
      fn: total.fn + c.fn,
      fp: total.fp + c.fp,
      vn: total.vn + c.vn,
    }),
    { vp: 0, fn: 0, fp: 0, vn: 0 },
  );
}

function dividir(numerador: number, denominador: number): number | null {
  return denominador === 0 ? null : numerador / denominador;
}

/**
 * precision = VP / (VP + FP), recall = VP / (VP + FN), F1 = 2·VP / (2·VP + FP + FN).
 * This F1 formula gives the same value as the harmonic mean of precision and recall,
 * but it is still defined when precision is not (a detector that flags nothing: VP = FP = 0).
 */
export function calcularMetricas(conteo: Conteo): Metricas {
  return {
    ...conteo,
    precision: dividir(conteo.vp, conteo.vp + conteo.fp),
    recall: dividir(conteo.vp, conteo.vp + conteo.fn),
    f1: dividir(2 * conteo.vp, 2 * conteo.vp + conteo.fp + conteo.fn),
  };
}

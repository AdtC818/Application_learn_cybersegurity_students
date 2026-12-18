import type { TipoVulnerabilidad } from '../src/domain/entities/Hallazgo';

// Benchmark metrics. Pure functions (no files, no console), so they can be tested with invented numbers.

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

/** Counts plus the derived metrics. A metric is null when it is not defined (division by zero). */
export interface Metricas extends Conteo {
  precision: number | null;
  recall: number | null;
  f1: number | null;
}

export interface Intervalo {
  inferior: number;
  superior: number;
}

const CLAVE_DE_RESULTADO: Record<ResultadoCaso, keyof Conteo> = {
  VP: 'vp',
  FN: 'fn',
  FP: 'fp',
  VN: 'vn',
};

/**
 * A vulnerable case is a VP if at least one finding has the case's own category, otherwise a FN.
 * A safe case is a VN only if it produced no findings at all, otherwise a FP.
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

export function contarResultados(resultados: readonly ResultadoCaso[]): Conteo {
  const conteo: Conteo = { vp: 0, fn: 0, fp: 0, vn: 0 };
  for (const resultado of resultados) {
    conteo[CLAVE_DE_RESULTADO[resultado]] += 1;
  }
  return conteo;
}

/** Adds up several counts. Used for the TOTAL row. */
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
 * precision = VP / (VP + FP), recall = VP / (VP + FN), F1 = 2*VP / (2*VP + FP + FN).
 * This F1 formula equals the harmonic mean of precision and recall, and it still works
 * when precision is not defined (a detector that flags nothing).
 */
export function calcularMetricas(conteo: Conteo): Metricas {
  return {
    ...conteo,
    precision: dividir(conteo.vp, conteo.vp + conteo.fp),
    recall: dividir(conteo.vp, conteo.vp + conteo.fn),
    f1: dividir(2 * conteo.vp, 2 * conteo.vp + conteo.fp + conteo.fn),
  };
}

const Z_95 = 1.96;

/** 95 % Wilson score interval for a proportion (aciertos out of total). Null when total is 0. */
export function intervaloWilson(aciertos: number, total: number): Intervalo | null {
  if (total === 0) {
    return null;
  }
  const p = aciertos / total;
  const z2 = Z_95 * Z_95;
  const divisor = 1 + z2 / total;
  const centro = (p + z2 / (2 * total)) / divisor;
  const margen = (Z_95 * Math.sqrt((p * (1 - p)) / total + z2 / (4 * total * total))) / divisor;
  return { inferior: Math.max(0, centro - margen), superior: Math.min(1, centro + margen) };
}

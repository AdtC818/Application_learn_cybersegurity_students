import type { Conteo } from './metricas';

// Compares the current counts with the saved baseline. Pure logic, no files.

export interface Comparacion {
  regresiones: string[];
  mejoras: string[];
}

/**
 * A category regresses when its VP go down or its FP go up.
 * A category that is not in the baseline also counts as a regression, so the
 * baseline is always updated on purpose. Improvements are only reported.
 */
export function compararConBaseline(
  actual: Readonly<Record<string, Conteo>>,
  baseline: Readonly<Record<string, Conteo>>,
): Comparacion {
  const regresiones: string[] = [];
  const mejoras: string[] = [];

  for (const [categoria, conteo] of Object.entries(actual)) {
    const base = Object.hasOwn(baseline, categoria) ? baseline[categoria] : undefined;
    if (base === undefined) {
      regresiones.push(`${categoria}: no está en baseline.json`);
      continue;
    }
    if (conteo.vp < base.vp) regresiones.push(`${categoria}: VP bajó de ${base.vp} a ${conteo.vp}`);
    if (conteo.fp > base.fp) regresiones.push(`${categoria}: FP subió de ${base.fp} a ${conteo.fp}`);
    if (conteo.vp > base.vp) mejoras.push(`${categoria}: VP subió de ${base.vp} a ${conteo.vp}`);
    if (conteo.fp < base.fp) mejoras.push(`${categoria}: FP bajó de ${base.fp} a ${conteo.fp}`);
  }

  return { regresiones, mejoras };
}

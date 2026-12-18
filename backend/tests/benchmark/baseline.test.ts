import { describe, expect, it } from 'vitest';
import { compararConBaseline } from '../../benchmark/baseline';

const baseline = {
  SQL_INJECTION: { vp: 4, fn: 1, fp: 1, vn: 4 },
  XSS: { vp: 3, fn: 2, fp: 0, vn: 5 },
};

describe('Banco de pruebas: comparación contra el baseline', () => {
  it('marca una regresión si bajan los VP de una categoría', () => {
    const actual = { ...baseline, XSS: { vp: 2, fn: 3, fp: 0, vn: 5 } };

    expect(compararConBaseline(actual, baseline)).toEqual({
      regresiones: ['XSS: VP bajó de 3 a 2'],
      mejoras: [],
    });
  });

  it('marca una regresión si suben los FP de una categoría', () => {
    const actual = { ...baseline, SQL_INJECTION: { vp: 4, fn: 1, fp: 2, vn: 3 } };

    expect(compararConBaseline(actual, baseline).regresiones).toEqual(['SQL_INJECTION: FP subió de 1 a 2']);
  });

  it('solo informa las mejoras, sin contarlas como regresión', () => {
    const actual = { ...baseline, SQL_INJECTION: { vp: 5, fn: 0, fp: 0, vn: 5 } };

    expect(compararConBaseline(actual, baseline)).toEqual({
      regresiones: [],
      mejoras: ['SQL_INJECTION: VP subió de 4 a 5', 'SQL_INJECTION: FP bajó de 1 a 0'],
    });
  });

  it('no reporta nada si los conteos son iguales al baseline', () => {
    expect(compararConBaseline(baseline, baseline)).toEqual({ regresiones: [], mejoras: [] });
  });

  it('marca una regresión si una categoría no está en el baseline', () => {
    const actual = { ...baseline, SSRF: { vp: 3, fn: 2, fp: 1, vn: 4 } };

    expect(compararConBaseline(actual, baseline).regresiones).toEqual(['SSRF: no está en baseline.json']);
  });
});

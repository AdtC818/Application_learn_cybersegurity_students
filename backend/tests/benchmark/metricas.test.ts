import { describe, expect, it } from 'vitest';
import {
  calcularMetricas,
  clasificarCaso,
  contarResultados,
  intervaloWilson,
  sumarConteos,
} from '../../benchmark/metricas';

describe('Banco de pruebas: cálculo de métricas', () => {
  it('calcula precisión, recall y F1 con 3 VP, 1 FN, 1 FP y 5 VN', () => {
    const metricas = calcularMetricas({ vp: 3, fn: 1, fp: 1, vn: 5 });

    expect(metricas).toMatchObject({ vp: 3, fn: 1, fp: 1, vn: 5 });
    expect(metricas.precision).toBeCloseTo(0.75);
    expect(metricas.recall).toBeCloseTo(0.75);
    expect(metricas.f1).toBeCloseTo(0.75);
  });

  it('deja la precisión en null y el F1 en 0 cuando el detector no marca nada', () => {
    const metricas = calcularMetricas({ vp: 0, fn: 1, fp: 0, vn: 1 });

    expect(metricas.precision).toBeNull();
    expect(metricas.recall).toBe(0);
    expect(metricas.f1).toBe(0);
  });

  it('deja precisión, recall y F1 en null cuando solo hay verdaderos negativos', () => {
    const metricas = calcularMetricas({ vp: 0, fn: 0, fp: 0, vn: 5 });

    expect(metricas.precision).toBeNull();
    expect(metricas.recall).toBeNull();
    expect(metricas.f1).toBeNull();
  });

  it('un caso vulnerable es VP solo si aparece un hallazgo de su propia categoría', () => {
    expect(clasificarCaso('SQL_INJECTION', 'vulnerable', ['XSS', 'SQL_INJECTION'])).toBe('VP');
    expect(clasificarCaso('SQL_INJECTION', 'vulnerable', ['XSS'])).toBe('FN');
    expect(clasificarCaso('SQL_INJECTION', 'vulnerable', [])).toBe('FN');
  });

  it('un caso seguro es VN solo si no produce ningún hallazgo de ningún tipo', () => {
    expect(clasificarCaso('SSRF', 'seguro', [])).toBe('VN');
    expect(clasificarCaso('SSRF', 'seguro', ['SSRF'])).toBe('FP');
    expect(clasificarCaso('SSRF', 'seguro', ['HARDCODED_SECRETS'])).toBe('FP');
  });

  it('el total suma los conteos de todas las categorías', () => {
    const sql = contarResultados(['VP', 'VP', 'FN', 'VN']);
    const xss = contarResultados(['FN', 'FP', 'VN', 'VN']);

    expect(sql).toEqual({ vp: 2, fn: 1, fp: 0, vn: 1 });
    expect(xss).toEqual({ vp: 0, fn: 1, fp: 1, vn: 2 });
    expect(sumarConteos([sql, xss])).toEqual({ vp: 2, fn: 2, fp: 1, vn: 3 });
  });

  it('calcula el intervalo de Wilson del 95 % con 5 aciertos de 10', () => {
    const intervalo = intervaloWilson(5, 10);

    expect(intervalo?.inferior).toBeCloseTo(0.2366, 4);
    expect(intervalo?.superior).toBeCloseTo(0.7634, 4);
  });

  it('devuelve null en el intervalo de Wilson cuando el total es 0', () => {
    expect(intervaloWilson(0, 0)).toBeNull();
  });
});

import { describe, expect, it } from 'vitest';
import { CorsMisconfigurationDetector } from '../../src/domain/detectores/CorsMisconfigurationDetector';
import { parsearFragmento } from '../ayudaAst';

describe('CorsMisconfigurationDetector', () => {
  const detector = new CorsMisconfigurationDetector();

  it('detecta Access-Control-Allow-Origin fijado manualmente a *', () => {
    const codigo = `res.setHeader('Access-Control-Allow-Origin', '*');`;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(1);
    expect(hallazgos[0].tipo).toBe('CORS_MISCONFIGURATION');
  });

  it('detecta cors() configurado con origin comodín', () => {
    const codigo = `app.use(cors({ origin: '*' }));`;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(1);
  });

  it('no reporta nada cuando el origen es una lista explícita', () => {
    const codigo = `app.use(cors({ origin: 'https://mi-sitio.com' }));`;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(0);
  });

  it('no reporta nada cuando la cabecera manual usa un origen específico', () => {
    const codigo = `res.header('Access-Control-Allow-Origin', 'https://mi-sitio.com');`;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(0);
  });

  it('reporta la línea y la severidad MEDIA con cors y origin: true', () => {
    const codigo = `
      const app = express();
      app.use(cors({ origin: true, credentials: true }));
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(1);
    expect(hallazgos[0].linea).toBe(3);
    expect(hallazgos[0].severidad).toBe('MEDIA');
  });
});

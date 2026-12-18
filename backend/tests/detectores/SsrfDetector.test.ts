import { describe, expect, it } from 'vitest';
import { SsrfDetector } from '../../src/domain/detectores/SsrfDetector';
import { parsearFragmento } from '../ayudaAst';

describe('SsrfDetector', () => {
  const detector = new SsrfDetector();

  it('detecta un fetch hacia una URL controlada por el usuario', () => {
    const codigo = `
      app.get('/proxy', async (req, res) => {
        const respuesta = await fetch(req.query.url);
        res.send(await respuesta.text());
      });
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(1);
    expect(hallazgos[0].tipo).toBe('SSRF');
  });

  it('no reporta nada para una URL fija en el código', () => {
    const codigo = `
      async function obtenerDatos() {
        const respuesta = await fetch('https://api.miservicio.com/datos');
        return respuesta.json();
      }
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(0);
  });

  it('detecta axios.get con un template literal que lleva req.query', () => {
    const codigo = `
      app.get('/estado', async (req, res) => {
        const respuesta = await axios.get(\`http://\${req.query.host}/estado\`);
        res.json(respuesta.data);
      });
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(1);
  });

  it('no reporta nada cuando el dato del usuario solo va en params hacia una URL fija', () => {
    const codigo = `
      app.get('/clima', async (req, res) => {
        const respuesta = await axios.get('https://api.clima.example.com/hoy', { params: { ciudad: req.query.ciudad } });
        res.json(respuesta.data);
      });
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(0);
  });

  it('reporta la línea y la severidad ALTA con http.request y req.body', () => {
    const codigo = `
      app.post('/reenviar', (req, res) => {
        http.request(req.body.destino, (respuesta) => respuesta.pipe(res)).end();
      });
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(1);
    expect(hallazgos[0].linea).toBe(3);
    expect(hallazgos[0].severidad).toBe('ALTA');
  });
});

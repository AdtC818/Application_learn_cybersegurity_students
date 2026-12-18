import { describe, expect, it } from 'vitest';
import { PathTraversalDetector } from '../../src/domain/detectores/PathTraversalDetector';
import { parsearFragmento } from '../ayudaAst';

describe('PathTraversalDetector', () => {
  const detector = new PathTraversalDetector();

  it('detecta una ruta construida a partir de req.params', () => {
    const codigo = `
      app.get('/files/:nombre', (req, res) => {
        fs.readFile(req.params.nombre, (err, data) => res.send(data));
      });
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(1);
    expect(hallazgos[0].tipo).toBe('PATH_TRAVERSAL');
  });

  it('no reporta nada para una ruta fija', () => {
    const codigo = `fs.readFile('./datos/config.json', (err, data) => {});`;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(0);
  });

  it('detecta un template literal con req.body en fs.unlinkSync', () => {
    const codigo = `
      app.delete('/archivos', (req, res) => {
        fs.unlinkSync(\`./tmp/\${req.body.archivo}\`);
      });
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(1);
  });

  it('no reporta nada cuando el nombre pasa por path.basename', () => {
    const codigo = `
      app.get('/descargar', (req, res) => {
        fs.readFile('./uploads/' + path.basename(req.query.archivo), (err, data) => res.send(data));
      });
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(0);
  });

  it('reporta la línea y la severidad ALTA con fs.writeFileSync y req.body', () => {
    const codigo = `
      app.post('/guardar', (req, res) => {
        fs.writeFileSync(req.body.ruta, req.body.contenido);
      });
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(1);
    expect(hallazgos[0].linea).toBe(3);
    expect(hallazgos[0].severidad).toBe('ALTA');
  });
});

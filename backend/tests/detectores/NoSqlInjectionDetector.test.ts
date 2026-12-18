import { describe, expect, it } from 'vitest';
import { NoSqlInjectionDetector } from '../../src/domain/detectores/NoSqlInjectionDetector';
import { parsearFragmento } from '../ayudaAst';

describe('NoSqlInjectionDetector', () => {
  const detector = new NoSqlInjectionDetector();

  it('detecta pasar req.body directamente como filtro de Mongo', () => {
    const codigo = `
      app.post('/login', (req, res) => {
        Usuario.findOne(req.body);
      });
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(1);
    expect(hallazgos[0].tipo).toBe('NOSQL_INJECTION');
  });

  it('no reporta nada cuando el filtro se construye explícitamente', () => {
    const codigo = `
      app.post('/login', (req, res) => {
        Usuario.findOne({ email: req.body.email });
      });
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(0);
  });

  it('detecta req.body usado como documento de actualización en updateOne', () => {
    const codigo = `
      app.put('/usuarios/:id', (req, res) => {
        Usuario.updateOne({ _id: req.params.id }, req.body);
      });
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(1);
  });

  it('no reporta nada cuando el filtro convierte el valor a texto', () => {
    const codigo = `
      app.get('/productos', (req, res) => {
        Producto.find({ categoria: String(req.query.categoria) });
      });
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(0);
  });

  it('reporta la línea y la severidad CRITICA con deleteMany y req.query', () => {
    const codigo = `
      app.delete('/carrito', (req, res) => {
        Carrito.deleteMany(req.query);
      });
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(1);
    expect(hallazgos[0].linea).toBe(3);
    expect(hallazgos[0].severidad).toBe('CRITICA');
  });
});

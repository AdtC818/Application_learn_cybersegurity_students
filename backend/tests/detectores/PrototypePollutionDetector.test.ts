import { describe, expect, it } from 'vitest';
import { PrototypePollutionDetector } from '../../src/domain/detectores/PrototypePollutionDetector';
import { parsearFragmento } from '../ayudaAst';

describe('PrototypePollutionDetector', () => {
  const detector = new PrototypePollutionDetector();

  it('detecta _.merge fusionando req.body en un objeto existente', () => {
    const codigo = `
      app.post('/perfil', (req, res) => {
        _.merge(perfilActual, req.body);
      });
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(1);
    expect(hallazgos[0].tipo).toBe('PROTOTYPE_POLLUTION');
  });

  it('no reporta nada cuando se fusionan objetos literales sin entrada externa', () => {
    const codigo = `const config = Object.assign({}, valoresPorDefecto, { modo: 'oscuro' });`;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(0);
  });

  it('detecta Object.assign copiando req.body sobre un objeto existente', () => {
    const codigo = `
      app.put('/perfil', (req, res) => {
        Object.assign(usuarioActual, req.body);
      });
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(1);
  });

  it('no reporta nada cuando _.merge recibe solo campos elegidos de req.body', () => {
    const codigo = `
      app.put('/perfil', (req, res) => {
        _.merge(perfil, { nombre: req.body.nombre, bio: req.body.bio });
      });
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(0);
  });

  it('reporta la línea y la severidad ALTA con $.extend y req.query', () => {
    const codigo = `
      app.get('/config', (req, res) => {
        $.extend(true, config, req.query);
      });
    `;
    const hallazgos = detector.detectar(parsearFragmento(codigo), codigo);
    expect(hallazgos).toHaveLength(1);
    expect(hallazgos[0].linea).toBe(3);
    expect(hallazgos[0].severidad).toBe('ALTA');
  });
});

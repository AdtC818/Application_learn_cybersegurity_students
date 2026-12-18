// caso: la fórmula sale de un mapa de funciones permitidas
const express = require('express');

const app = express();
const FORMULAS = {
  doble: (x) => x * 2,
  cuadrado: (x) => x * x,
  mitad: (x) => x / 2,
};

app.get('/formula', (req, res) => {
  const nombre = String(req.query.formula);
  const x = Number(req.query.x);
  if (!Object.hasOwn(FORMULAS, nombre) || Number.isNaN(x)) {
    return res.status(400).json({ error: 'Fórmula no válida' });
  }
  res.json({ resultado: FORMULAS[nombre](x) });
});

app.listen(3000);

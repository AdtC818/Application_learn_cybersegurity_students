// caso: calculadora con un mapa de operaciones permitidas y números convertidos con Number
const express = require('express');

const app = express();
const OPERACIONES = {
  sumar: (a, b) => a + b,
  restar: (a, b) => a - b,
  multiplicar: (a, b) => a * b,
};

app.get('/calcular', (req, res) => {
  const { a, b, op } = req.query;
  const x = Number(a);
  const y = Number(b);
  if (!Object.hasOwn(OPERACIONES, op) || Number.isNaN(x) || Number.isNaN(y)) {
    return res.status(400).json({ error: 'Operación no válida' });
  }
  res.json({ resultado: OPERACIONES[op](x, y) });
});

// caso: calculadora que evalúa con eval la expresión que llega en req.query.expresion
const express = require('express');

const app = express();

app.get('/calcular', (req, res) => {
  const resultado = eval(req.query.expresion);
  res.json({ resultado });
});

app.listen(3000);

// caso: arma en una variable el cuerpo de una función con req.query.formula y lo pasa a new Function
const express = require('express');

const app = express();

app.get('/formula', (req, res) => {
  const cuerpo = 'return ' + req.query.formula;
  const calcular = new Function('x', cuerpo);
  res.json({ resultado: calcular(Number(req.query.x)) });
});

app.listen(3000);

// caso: una función auxiliar evalúa reglas con vm.runInNewContext y recibe req.body.regla
// limitacion: vm no aparece entre las funciones que el README dice revisar (eval, Function, exec) y el texto llega por parámetro
const express = require('express');
const vm = require('vm');

const app = express();
app.use(express.json());

function evaluarRegla(regla, datos) {
  return vm.runInNewContext(regla, { datos });
}

app.post('/reglas/probar', (req, res) => {
  const cumple = evaluarRegla(req.body.regla, req.body.datos);
  res.json({ cumple: Boolean(cumple) });
});

app.listen(3000);

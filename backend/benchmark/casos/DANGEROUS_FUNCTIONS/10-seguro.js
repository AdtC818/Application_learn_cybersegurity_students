// caso: las reglas son funciones fijas en un mapa y no se ejecuta texto que llegue en la petición
const express = require('express');

const app = express();
app.use(express.json());

const REGLAS = {
  mayorDeEdad: (datos) => datos.edad >= 18,
  correoInstitucional: (datos) => String(datos.correo).endsWith('@universidad.edu.co'),
};

function evaluarRegla(nombre, datos) {
  return Object.hasOwn(REGLAS, nombre) ? REGLAS[nombre](datos) : false;
}

app.post('/reglas/probar', (req, res) => {
  const cumple = evaluarRegla(String(req.body.regla), req.body.datos ?? {});
  res.json({ cumple: Boolean(cumple) });
});

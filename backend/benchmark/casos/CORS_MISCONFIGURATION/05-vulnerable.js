// caso: las opciones de cors van en una variable que acepta cualquier origen con credenciales
// limitacion: las opciones llegan a cors() por una variable y hoy no se sigue el dato de una variable a otra
const express = require('express');
const cors = require('cors');

const app = express();
const opcionesCors = { origin: true, credentials: true };

app.use(cors(opcionesCors));

app.get('/api/perfil', (req, res) => {
  res.json({ id: req.user.id, nombre: req.user.nombre });
});

app.listen(3000);

// caso: la misma ruta comprueba la sección con Object.hasOwn y rechaza __proto__, constructor y prototype
const express = require('express');

const app = express();
app.use(express.json());

const ajustes = { tema: { color: 'claro' }, notificaciones: { correo: true } };
const CLAVES_PROHIBIDAS = ['__proto__', 'constructor', 'prototype'];

app.put('/ajustes', (req, res) => {
  const seccion = String(req.body.seccion);
  const clave = String(req.body.clave);
  if (!Object.hasOwn(ajustes, seccion) || CLAVES_PROHIBIDAS.includes(clave)) {
    return res.status(400).json({ error: 'Ajuste no válido' });
  }
  ajustes[seccion][clave] = req.body.valor;
  res.json(ajustes);
});

app.listen(3000);

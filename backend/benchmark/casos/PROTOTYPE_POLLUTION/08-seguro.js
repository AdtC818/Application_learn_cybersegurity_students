// caso: el mismo recorrido rechaza __proto__, constructor y prototype y solo baja por propiedades propias
const express = require('express');

const app = express();
app.use(express.json());

const config = { correo: { remitente: 'avisos' }, interfaz: { idioma: 'es' } };
const CLAVES_PROHIBIDAS = ['__proto__', 'constructor', 'prototype'];

app.post('/config', (req, res) => {
  const partes = `${req.body.seccion}.${req.body.opcion}`.split('.');
  if (partes.some((parte) => CLAVES_PROHIBIDAS.includes(parte))) return res.status(400).json({ error: 'Ruta no válida' });
  let actual = config;
  for (const parte of partes.slice(0, -1)) {
    if (!Object.hasOwn(actual, parte)) actual[parte] = {};
    actual = actual[parte];
  }
  actual[partes[partes.length - 1]] = req.body.valor;
  res.json(config);
});

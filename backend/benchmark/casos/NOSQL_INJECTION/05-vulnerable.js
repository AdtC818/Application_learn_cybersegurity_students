// caso: el filtro del login se arma en una variable con los campos de req.body (driver nativo)
// limitacion: el filtro pasa por una variable antes de findOne y hoy no se sigue el dato de una variable a otra
const express = require('express');
const { getDb } = require('../db'); // devuelve la base de datos del MongoClient

const router = express.Router();

router.post('/login', async (req, res) => {
  const filtro = { usuario: req.body.usuario, clave: req.body.clave };
  const encontrado = await getDb().collection('usuarios').findOne(filtro);
  if (!encontrado) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }
  res.json({ ok: true });
});

module.exports = router;

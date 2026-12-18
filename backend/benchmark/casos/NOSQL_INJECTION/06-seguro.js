// caso: el mismo login con el usuario convertido a texto y la clave comparada con bcrypt
const express = require('express');
const bcrypt = require('bcrypt');
const { getDb } = require('../db'); // devuelve la base de datos del MongoClient

const router = express.Router();

router.post('/login', async (req, res) => {
  const filtro = { usuario: String(req.body.usuario) };
  const encontrado = await getDb().collection('usuarios').findOne(filtro);
  const claveOk = encontrado && (await bcrypt.compare(String(req.body.clave), encontrado.claveHash));
  if (!claveOk) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }
  res.json({ ok: true });
});

module.exports = router;

// caso: una función auxiliar guarda las contraseñas con sha1 y sin sal
const express = require('express');
const crypto = require('crypto');
const usuarios = require('../repositorios/usuarios');

const router = express.Router();

function hashearPassword(password) {
  return crypto.createHash('sha1').update(password).digest('hex');
}

router.post('/registro', async (req, res) => {
  await usuarios.crear(req.body.email, hashearPassword(String(req.body.password)));
  res.status(201).json({ ok: true });
});

module.exports = router;

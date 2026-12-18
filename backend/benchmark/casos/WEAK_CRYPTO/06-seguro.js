// caso: el mismo registro deriva la contraseña con scrypt y una sal aleatoria
const express = require('express');
const crypto = require('crypto');
const { promisify } = require('util');
const usuarios = require('../repositorios/usuarios');

const router = express.Router();
const scrypt = promisify(crypto.scrypt);
const LONGITUD_CLAVE = 64;

router.post('/registro', async (req, res) => {
  const sal = crypto.randomBytes(16);
  const derivada = await scrypt(String(req.body.password), sal, LONGITUD_CLAVE);
  await usuarios.crear(req.body.email, sal.toString('hex') + ':' + derivada.toString('hex'));
  res.status(201).json({ ok: true });
});

module.exports = router;

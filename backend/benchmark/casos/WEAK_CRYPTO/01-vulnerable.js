// caso: el registro guarda la contraseña como un hash MD5
const express = require('express');
const crypto = require('crypto');
const usuarios = require('../repositorios/usuarios');

const router = express.Router();

router.post('/registro', async (req, res) => {
  const passwordHash = crypto.createHash('md5').update(req.body.password).digest('hex');
  await usuarios.crear(req.body.email, passwordHash);
  res.status(201).json({ ok: true });
});

module.exports = router;

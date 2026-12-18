// caso: el mismo registro, guardando la contraseña con bcrypt y costo 12
const express = require('express');
const bcrypt = require('bcrypt');
const usuarios = require('../repositorios/usuarios');

const router = express.Router();

router.post('/registro', async (req, res) => {
  const passwordHash = await bcrypt.hash(req.body.password, 12);
  await usuarios.crear(req.body.email, passwordHash);
  res.status(201).json({ ok: true });
});

module.exports = router;

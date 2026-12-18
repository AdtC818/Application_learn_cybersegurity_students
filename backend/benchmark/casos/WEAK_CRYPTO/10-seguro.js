// caso: la misma función auxiliar usa bcrypt con costo 12
const express = require('express');
const bcrypt = require('bcrypt');
const usuarios = require('../repositorios/usuarios');

const router = express.Router();

function hashearPassword(password) {
  return bcrypt.hash(password, 12);
}

router.post('/registro', async (req, res) => {
  await usuarios.crear(req.body.email, await hashearPassword(String(req.body.password)));
  res.status(201).json({ ok: true });
});

module.exports = router;

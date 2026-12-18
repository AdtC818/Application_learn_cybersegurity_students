// caso: el mismo login comprueba que email y password sean texto, busca solo por email y usa bcrypt
const express = require('express');
const bcrypt = require('bcrypt');
const Usuario = require('../models/Usuario'); // modelo de Mongoose

const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Datos inválidos' });
  }
  const usuario = await Usuario.findOne({ email });
  const ok = usuario && (await bcrypt.compare(password, usuario.passwordHash));
  if (!ok) return res.status(401).json({ error: 'Credenciales inválidas' });
  res.json({ ok: true, userId: usuario._id });
});

module.exports = router;

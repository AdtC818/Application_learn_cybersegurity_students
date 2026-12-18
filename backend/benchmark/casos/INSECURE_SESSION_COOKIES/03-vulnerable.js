// caso: guarda el token de sesión con res.cookie sin ninguna opción
// limitacion: res.cookie sin flags, una forma que hoy no se detecta
const express = require('express');
const jwt = require('jsonwebtoken');
const { autenticar } = require('../servicios/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  const usuario = await autenticar(req.body.email, req.body.password);
  if (!usuario) return res.status(401).json({ error: 'Credenciales inválidas' });
  const token = jwt.sign({ id: usuario.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.cookie('token', token);
  res.json({ ok: true });
});

module.exports = router;

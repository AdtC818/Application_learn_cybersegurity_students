// caso: el mismo login pone la cookie con httpOnly, secure, sameSite strict y maxAge
const express = require('express');
const jwt = require('jsonwebtoken');
const { autenticar } = require('../servicios/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  const usuario = await autenticar(req.body.email, req.body.password);
  if (!usuario) return res.status(401).json({ error: 'Credenciales inválidas' });
  const token = jwt.sign({ id: usuario.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.cookie('token', token, { httpOnly: true, secure: true, sameSite: 'strict', maxAge: 60 * 60 * 1000 });
  res.json({ ok: true });
});

module.exports = router;

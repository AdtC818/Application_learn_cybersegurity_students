// caso: el mismo header Set-Cookie con HttpOnly, Secure, SameSite=Strict y Max-Age
const express = require('express');
const crypto = require('crypto');
const sesiones = require('../servicios/sesiones');

const router = express.Router();

router.post('/login', async (req, res) => {
  const usuario = await sesiones.validar(req.body.email, req.body.password);
  if (!usuario) return res.status(401).json({ error: 'Credenciales inválidas' });
  const idSesion = crypto.randomBytes(32).toString('hex');
  await sesiones.guardar(idSesion, usuario.id);
  res.setHeader('Set-Cookie', `sesion=${idSesion}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=3600`);
  res.json({ ok: true });
});

module.exports = router;

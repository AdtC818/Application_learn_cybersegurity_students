// caso: arma a mano el header Set-Cookie con un template literal y sin HttpOnly ni Secure
// limitacion: la cookie se escribe a mano como texto en el header Set-Cookie; hoy el analizador no reconoce esta forma
const express = require('express');
const crypto = require('crypto');
const sesiones = require('../servicios/sesiones');

const router = express.Router();

router.post('/login', async (req, res) => {
  const usuario = await sesiones.validar(req.body.email, req.body.password);
  if (!usuario) return res.status(401).json({ error: 'Credenciales inválidas' });
  const idSesion = crypto.randomBytes(32).toString('hex');
  await sesiones.guardar(idSesion, usuario.id);
  res.setHeader('Set-Cookie', `sesion=${idSesion}; Path=/`);
  res.json({ ok: true });
});

module.exports = router;

// caso: el login escribe en consola el email y la contraseña que llegan en req.body
const express = require('express');
const { autenticar } = require('../servicios/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  console.log('Intento de login:', req.body.email, req.body.password);
  const usuario = await autenticar(req.body.email, req.body.password);
  if (!usuario) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }
  res.json({ ok: true });
});

module.exports = router;

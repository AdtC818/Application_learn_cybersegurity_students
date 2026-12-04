// caso: el mismo login, que solo registra el id del usuario cuando entra bien
const express = require('express');
const { autenticar } = require('../servicios/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  const usuario = await autenticar(req.body.email, req.body.password);
  if (!usuario) {
    console.warn('Login fallido');
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }
  console.log('Login correcto del usuario', usuario.id);
  res.json({ ok: true });
});

module.exports = router;

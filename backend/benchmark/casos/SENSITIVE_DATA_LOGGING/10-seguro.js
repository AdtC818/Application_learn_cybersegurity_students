// caso: la misma función de logs, pero la ruta solo le pasa el id del usuario
const express = require('express');
const usuarios = require('../repositorios/usuarios');

const router = express.Router();

function registrarEvento(evento, datos) {
  console.log(`[${new Date().toISOString()}] ${evento}`, JSON.stringify(datos));
}

router.post('/cambiar-password', async (req, res) => {
  await usuarios.cambiarPassword(req.user.id, req.body.passwordNueva);
  registrarEvento('cambio-password', { userId: req.user.id });
  res.json({ ok: true });
});

module.exports = router;

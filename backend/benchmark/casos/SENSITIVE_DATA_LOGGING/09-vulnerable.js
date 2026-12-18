// caso: una función auxiliar de logs escribe todo lo que recibe y la ruta le pasa la contraseña nueva
// limitacion: la contraseña llega a console.log como parámetro de otra función y hoy no se sigue el dato de una variable a otra
const express = require('express');
const usuarios = require('../repositorios/usuarios');

const router = express.Router();

function registrarEvento(evento, datos) {
  console.log(`[${new Date().toISOString()}] ${evento}`, JSON.stringify(datos));
}

router.post('/cambiar-password', async (req, res) => {
  await usuarios.cambiarPassword(req.user.id, req.body.passwordNueva);
  registrarEvento('cambio-password', { userId: req.user.id, passwordNueva: req.body.passwordNueva });
  res.json({ ok: true });
});

module.exports = router;

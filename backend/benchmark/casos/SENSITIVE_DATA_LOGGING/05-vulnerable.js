// caso: guarda req.body en una variable y la escribe completa en consola; el body trae la contraseña
// limitacion: el body llega a console.log por una variable y hoy no se sigue el dato de una variable a otra
const express = require('express');
const usuarios = require('../repositorios/usuarios');

const router = express.Router();

router.post('/registro', async (req, res) => {
  const datos = req.body;
  console.log('Registro recibido:', datos);
  await usuarios.registrar(datos);
  res.status(201).json({ ok: true });
});

module.exports = router;

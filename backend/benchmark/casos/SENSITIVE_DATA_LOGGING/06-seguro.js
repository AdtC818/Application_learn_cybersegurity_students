// caso: el mismo registro separa la contraseña y solo escribe en consola el nombre de usuario
const express = require('express');
const usuarios = require('../repositorios/usuarios');

const router = express.Router();

router.post('/registro', async (req, res) => {
  const { password, ...datosPublicos } = req.body;
  console.log('Registro recibido para el usuario', datosPublicos.usuario);
  await usuarios.registrar({ ...datosPublicos, password });
  res.status(201).json({ ok: true });
});

module.exports = router;

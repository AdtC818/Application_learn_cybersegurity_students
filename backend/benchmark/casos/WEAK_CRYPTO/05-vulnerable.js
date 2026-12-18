// caso: el algoritmo del hash de contraseñas está en una variable y es md5
// limitacion: el nombre del algoritmo llega a createHash por una variable y hoy no se sigue el dato de una variable a otra
const express = require('express');
const crypto = require('crypto');
const usuarios = require('../repositorios/usuarios');

const router = express.Router();
const algoritmo = 'md5';

router.post('/registro', async (req, res) => {
  const passwordHash = crypto.createHash(algoritmo).update(String(req.body.password)).digest('hex');
  await usuarios.crear(req.body.email, passwordHash);
  res.status(201).json({ ok: true });
});

module.exports = router;

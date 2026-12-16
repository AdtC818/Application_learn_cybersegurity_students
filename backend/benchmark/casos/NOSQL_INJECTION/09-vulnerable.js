// caso: desestructura email y password de req.body y los pasa tal cual a findOne
// limitacion: los datos llegan en variables desestructuradas y hoy no se sigue el dato de una variable a otra
const express = require('express');
const Usuario = require('../models/Usuario'); // modelo de Mongoose

const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const usuario = await Usuario.findOne({ email, password });
  if (!usuario) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }
  res.json({ ok: true, userId: usuario._id });
});

module.exports = router;

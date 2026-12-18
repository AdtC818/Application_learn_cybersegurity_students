// caso: la misma búsqueda por nombre con una igualdad normal, sin $where
const express = require('express');
const Usuario = require('../models/Usuario'); // modelo de Mongoose

const router = express.Router();

router.get('/buscar', async (req, res) => {
  const usuarios = await Usuario.find({ nombre: String(req.query.nombre) }).select('nombre email');
  res.json(usuarios);
});

module.exports = router;

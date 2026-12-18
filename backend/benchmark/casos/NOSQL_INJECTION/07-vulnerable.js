// caso: $where con un template literal que mete req.query.nombre en el JavaScript que ejecuta MongoDB
const express = require('express');
const Usuario = require('../models/Usuario'); // modelo de Mongoose

const router = express.Router();

router.get('/buscar', async (req, res) => {
  const usuarios = await Usuario.find({ $where: `this.nombre === '${req.query.nombre}'` }).select('nombre email');
  res.json(usuarios);
});

module.exports = router;

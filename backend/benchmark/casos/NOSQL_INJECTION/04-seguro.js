// caso: la misma búsqueda, pero el filtro solo usa categoria y solo si es texto
const express = require('express');
const Producto = require('../models/Producto'); // modelo de Mongoose

const router = express.Router();

router.get('/productos', async (req, res) => {
  const filtro = {};
  if (typeof req.query.categoria === 'string') {
    filtro.categoria = req.query.categoria;
  }
  const productos = await Producto.find(filtro);
  res.json(productos);
});

module.exports = router;

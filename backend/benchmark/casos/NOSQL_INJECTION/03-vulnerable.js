// caso: la búsqueda de productos usa req.query completo como filtro (acepta ?precio[$gt]=0)
const express = require('express');
const Producto = require('../models/Producto'); // modelo de Mongoose

const router = express.Router();

router.get('/productos', async (req, res) => {
  const productos = await Producto.find(req.query);
  res.json(productos);
});

module.exports = router;

// caso: busca productos concatenando req.query.nombre dentro de pool.query (pg)
const express = require('express');
const pool = require('../db'); // Pool de pg

const router = express.Router();

router.get('/productos', async (req, res) => {
  const { rows } = await pool.query("SELECT id, nombre, precio FROM productos WHERE nombre = '" + req.query.nombre + "'");
  res.json(rows);
});

module.exports = router;

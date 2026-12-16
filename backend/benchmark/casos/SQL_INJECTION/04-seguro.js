// caso: la misma búsqueda con el nombre como parámetro $1
const express = require('express');
const pool = require('../db'); // Pool de pg

const router = express.Router();

router.get('/productos', async (req, res) => {
  const { rows } = await pool.query('SELECT id, nombre, precio FROM productos WHERE nombre = $1', [req.query.nombre]);
  res.json(rows);
});

module.exports = router;

// caso: el ORDER BY sale de una lista permitida y el id va como parámetro
const express = require('express');
const db = require('./db'); // conexión de mysql2

const router = express.Router();
const COLUMNAS_ORDEN = ['fecha', 'total'];

router.get('/usuarios/:id/pedidos', (req, res) => {
  const orden = COLUMNAS_ORDEN.includes(req.query.orden) ? req.query.orden : 'fecha';
  db.query(`SELECT * FROM pedidos WHERE usuario_id = ? ORDER BY ${orden}`, [req.params.id], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Error en la base de datos' });
    res.json(rows);
  });
});

module.exports = router;

// caso: template literal con req.params.id y req.query.orden dentro de db.query
const express = require('express');
const db = require('./db'); // conexión de mysql2

const router = express.Router();

router.get('/usuarios/:id/pedidos', (req, res) => {
  db.query(`SELECT * FROM pedidos WHERE usuario_id = ${req.params.id} ORDER BY ${req.query.orden}`, (err, rows) => {
    if (err) return res.status(500).json({ error: 'Error en la base de datos' });
    res.json(rows);
  });
});

module.exports = router;

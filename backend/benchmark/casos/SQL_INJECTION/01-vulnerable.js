// caso: concatena req.params.id directamente dentro de db.query
const express = require('express');
const db = require('./db'); // conexión de mysql2

const router = express.Router();

router.get('/usuarios/:id', (req, res) => {
  db.query('SELECT id, nombre, email FROM usuarios WHERE id = ' + req.params.id, (err, rows) => {
    if (err) return res.status(500).json({ error: 'Error en la base de datos' });
    res.json(rows[0] || null);
  });
});

module.exports = router;

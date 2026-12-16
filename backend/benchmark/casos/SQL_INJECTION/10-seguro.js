// caso: la misma función auxiliar con placeholder ? y el correo como parámetro
const express = require('express');
const db = require('./db'); // conexión de mysql2

const router = express.Router();

function buscarPorCorreo(correo, callback) {
  db.query('SELECT id, nombre FROM usuarios WHERE correo = ?', [correo], callback);
}

router.get('/buscar', (req, res) => {
  buscarPorCorreo(req.query.correo, (err, rows) => {
    if (err) return res.status(500).json({ error: 'Error en la base de datos' });
    res.json(rows);
  });
});

module.exports = router;

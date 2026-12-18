// caso: el login arma el SQL en una variable con req.body y después lo ejecuta
// limitacion: la consulta pasa por una variable antes de db.query y hoy no se sigue el dato de una variable a otra
const express = require('express');
const db = require('./db'); // conexión de mysql2

const router = express.Router();

router.post('/login', (req, res) => {
  const sql = "SELECT id FROM usuarios WHERE email = '" + req.body.email + "' AND password = '" + req.body.password + "'";
  db.query(sql, (err, rows) => {
    if (err || rows.length === 0) return res.status(401).json({ error: 'Credenciales inválidas' });
    res.json({ ok: true, userId: rows[0].id });
  });
});

module.exports = router;

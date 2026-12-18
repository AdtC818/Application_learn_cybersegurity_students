// caso: el mismo login con la consulta en una variable, placeholder ? y bcrypt para la contraseña
const express = require('express');
const bcrypt = require('bcrypt');
const db = require('./db'); // conexión de mysql2

const router = express.Router();

router.post('/login', (req, res) => {
  const sql = 'SELECT id, password_hash FROM usuarios WHERE email = ?';
  db.query(sql, [req.body.email], async (err, rows) => {
    const ok = !err && rows.length === 1 && (await bcrypt.compare(String(req.body.password), rows[0].password_hash));
    if (!ok) return res.status(401).json({ error: 'Credenciales inválidas' });
    res.json({ ok: true, userId: rows[0].id });
  });
});

module.exports = router;

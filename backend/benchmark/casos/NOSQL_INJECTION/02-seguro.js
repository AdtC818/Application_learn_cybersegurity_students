// caso: el mismo login, convirtiendo el email a texto y comparando la contraseña con bcrypt
const express = require('express');
const bcrypt = require('bcrypt');
const Usuario = require('../models/Usuario'); // modelo de Mongoose

const router = express.Router();

router.post('/login', async (req, res) => {
  const usuario = await Usuario.findOne({ email: String(req.body.email) });
  const passwordOk = usuario && (await bcrypt.compare(String(req.body.password), usuario.passwordHash));
  if (!passwordOk) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }
  res.json({ ok: true, userId: usuario._id });
});

module.exports = router;

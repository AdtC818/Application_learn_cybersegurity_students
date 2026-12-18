// caso: el mismo login solo escribe en consola el id del usuario, sin el token
const express = require('express');
const jwt = require('jsonwebtoken');
const { autenticar } = require('../servicios/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  const usuario = await autenticar(req.body.email, req.body.password);
  if (!usuario) return res.status(401).json({ error: 'Credenciales inválidas' });
  const token = jwt.sign({ id: usuario.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  console.log(`Token generado para el usuario ${usuario.id}`);
  res.json({ token });
});

module.exports = router;

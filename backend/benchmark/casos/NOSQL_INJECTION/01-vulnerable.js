// caso: login que pasa req.body.email y req.body.password directo a findOne (acepta {"$ne": null})
const express = require('express');
const Usuario = require('../models/Usuario'); // modelo de Mongoose

const router = express.Router();

router.post('/login', async (req, res) => {
  const usuario = await Usuario.findOne({ email: req.body.email, password: req.body.password });
  if (!usuario) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }
  res.json({ ok: true, userId: usuario._id });
});

module.exports = router;

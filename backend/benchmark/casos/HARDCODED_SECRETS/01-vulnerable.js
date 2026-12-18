// caso: la clave para firmar los JWT está escrita en el código
const express = require('express');
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'miClaveSuperSecreta123';
const router = express.Router();

router.post('/token', (req, res) => {
  const token = jwt.sign({ userId: req.user.id }, JWT_SECRET, { expiresIn: '1h' });
  res.json({ token });
});

module.exports = router;

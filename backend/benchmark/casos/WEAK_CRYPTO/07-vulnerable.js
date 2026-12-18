// caso: firma el enlace para darse de baja con md5 sobre un template literal que lleva el secreto
const express = require('express');
const crypto = require('crypto');

const router = express.Router();
const SECRETO = process.env.SECRETO_ENLACES;

function firmar(id, email) {
  return crypto.createHash('md5').update(`${id}:${email}:${SECRETO}`).digest('hex');
}

router.get('/baja', (req, res) => {
  if (firmar(req.query.id, req.query.email) !== req.query.firma) {
    return res.status(403).send('Enlace no válido');
  }
  res.send('Te diste de baja de los correos');
});

module.exports = router;

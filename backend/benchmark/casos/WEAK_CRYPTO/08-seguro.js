// caso: el mismo enlace firmado con HMAC-SHA256 y comparado con timingSafeEqual
const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const SECRETO = process.env.SECRETO_ENLACES;

function firmar(id, email) {
  return crypto.createHmac('sha256', SECRETO).update(`${id}:${email}`).digest('hex');
}

router.get('/baja', (req, res) => {
  const esperada = Buffer.from(firmar(req.query.id, req.query.email));
  const recibida = Buffer.from(String(req.query.firma));
  if (recibida.length !== esperada.length || !crypto.timingSafeEqual(recibida, esperada)) {
    return res.status(403).send('Enlace no válido');
  }
  res.send('Te diste de baja de los correos');
});

module.exports = router;

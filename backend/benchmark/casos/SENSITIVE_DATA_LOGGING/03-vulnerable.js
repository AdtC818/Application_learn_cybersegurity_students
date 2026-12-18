// caso: cuando un pago falla escribe en consola el número de tarjeta y el CVV
const express = require('express');
const pagos = require('../servicios/pagos');

const router = express.Router();

router.post('/pagar', async (req, res) => {
  const resultado = await pagos.cobrar(req.body);
  if (!resultado.aprobado) {
    console.error('Pago rechazado', req.body.numeroTarjeta, req.body.cvv);
    return res.status(402).json({ error: 'Pago rechazado' });
  }
  res.json({ ok: true });
});

module.exports = router;

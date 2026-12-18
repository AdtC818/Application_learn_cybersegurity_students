// caso: el mismo pago rechazado solo escribe en consola los últimos 4 dígitos de la tarjeta
const express = require('express');
const pagos = require('../servicios/pagos');

const router = express.Router();

router.post('/pagar', async (req, res) => {
  const resultado = await pagos.cobrar(req.body);
  if (!resultado.aprobado) {
    console.error('Pago rechazado, tarjeta terminada en', String(req.body.numeroTarjeta).slice(-4));
    return res.status(402).json({ error: 'Pago rechazado' });
  }
  res.json({ ok: true });
});

module.exports = router;

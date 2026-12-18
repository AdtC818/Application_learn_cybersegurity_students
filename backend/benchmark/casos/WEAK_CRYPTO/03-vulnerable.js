// caso: cifra la cédula del cliente con DES antes de guardarla
const express = require('express');
const crypto = require('crypto');
const clientes = require('../repositorios/clientes');

const router = express.Router();
const CLAVE = Buffer.from(process.env.CLAVE_CIFRADO, 'hex'); // 8 bytes

router.post('/clientes', async (req, res) => {
  const iv = crypto.randomBytes(8);
  const cipher = crypto.createCipheriv('des-cbc', CLAVE, iv);
  const cedula = Buffer.concat([cipher.update(String(req.body.cedula)), cipher.final()]);
  await clientes.crear(req.body.nombre, iv.toString('hex') + ':' + cedula.toString('hex'));
  res.status(201).json({ ok: true });
});

module.exports = router;

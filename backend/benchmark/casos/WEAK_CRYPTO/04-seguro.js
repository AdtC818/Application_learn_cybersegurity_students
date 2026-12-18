// caso: la misma cédula cifrada con AES-256-GCM, IV aleatorio y etiqueta de autenticación
const express = require('express');
const crypto = require('crypto');
const clientes = require('../repositorios/clientes');

const router = express.Router();
const CLAVE = Buffer.from(process.env.CLAVE_CIFRADO, 'hex'); // 32 bytes

router.post('/clientes', async (req, res) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', CLAVE, iv);
  const cedula = Buffer.concat([cipher.update(String(req.body.cedula)), cipher.final()]);
  const etiqueta = cipher.getAuthTag();
  await clientes.crear(req.body.nombre, [iv, etiqueta, cedula].map((b) => b.toString('hex')).join(':'));
  res.status(201).json({ ok: true });
});

module.exports = router;

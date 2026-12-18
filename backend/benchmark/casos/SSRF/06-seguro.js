// caso: el destino sale de un mapa fijo de servicios internos según req.query.servicio
const express = require('express');
const axios = require('axios');

const app = express();
const SERVICIOS = { pagos: 'http://pagos.interno:8080/estado', correo: 'http://correo.interno:8080/estado' };

app.get('/estado', async (req, res) => {
  const servicio = String(req.query.servicio);
  if (!Object.hasOwn(SERVICIOS, servicio)) {
    return res.status(400).json({ error: 'Servicio desconocido' });
  }
  const destino = SERVICIOS[servicio];
  try {
    const respuesta = await axios.get(destino, { timeout: 3000 });
    res.json(respuesta.data);
  } catch (err) {
    res.status(502).json({ error: 'El servicio no responde' });
  }
});

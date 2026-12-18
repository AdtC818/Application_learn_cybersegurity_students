// caso: arma en una variable la URL de un servicio interno con req.query.host y la pide con axios
// limitacion: la URL pasa por una variable antes de axios.get y hoy no se sigue el dato de una variable a otra
const express = require('express');
const axios = require('axios');

const app = express();

app.get('/estado', async (req, res) => {
  const destino = 'http://' + req.query.host + ':8080/estado';
  try {
    const respuesta = await axios.get(destino, { timeout: 3000 });
    res.json(respuesta.data);
  } catch (err) {
    res.status(502).json({ error: 'El servicio no responde' });
  }
});

app.listen(3000);

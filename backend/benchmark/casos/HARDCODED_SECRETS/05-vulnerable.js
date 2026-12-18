// caso: la clave de la API de mapas está en una variable con nombre en español y se manda en axios.get
const express = require('express');
const axios = require('axios');

const app = express();
const claveMapas = 'mapas-7f3a9c2e8b1d4f6a';

app.get('/geocodificar', async (req, res) => {
  try {
    const respuesta = await axios.get('https://api.mapas.example.com/geocode', {
      params: { q: String(req.query.direccion), key: claveMapas },
    });
    res.json(respuesta.data);
  } catch (err) {
    res.status(502).json({ error: 'No se pudo geocodificar' });
  }
});

app.listen(3000);

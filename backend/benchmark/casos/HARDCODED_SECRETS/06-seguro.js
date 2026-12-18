// caso: la misma clave de mapas se lee de una variable de entorno
const express = require('express');
const axios = require('axios');

const app = express();
const claveMapas = process.env.MAPAS_API_KEY;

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

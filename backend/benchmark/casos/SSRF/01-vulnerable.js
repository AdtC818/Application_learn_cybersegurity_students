// caso: el servidor descarga cualquier URL que llegue en req.query.url
const express = require('express');
const axios = require('axios');

const app = express();

app.get('/vista-previa', async (req, res) => {
  try {
    const respuesta = await axios.get(req.query.url);
    res.json({ estado: respuesta.status, contenido: respuesta.data });
  } catch (err) {
    res.status(502).json({ error: 'No se pudo descargar la URL' });
  }
});

app.listen(3000);

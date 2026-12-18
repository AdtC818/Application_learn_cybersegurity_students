// caso: descarga el favicon de un dominio con un template literal que lleva req.query.dominio
const express = require('express');
const axios = require('axios');

const app = express();

app.get('/favicon', async (req, res) => {
  try {
    const respuesta = await axios.get(`http://${req.query.dominio}/favicon.ico`, { responseType: 'arraybuffer' });
    res.type('image/x-icon').send(respuesta.data);
  } catch (err) {
    res.status(404).end();
  }
});

app.listen(3000);

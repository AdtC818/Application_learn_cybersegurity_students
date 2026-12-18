// caso: el dominio tiene que estar en una lista permitida antes de armar la URL
const express = require('express');
const axios = require('axios');

const app = express();
const DOMINIOS_PERMITIDOS = ['github.com', 'gitlab.com', 'wikipedia.org'];

app.get('/favicon', async (req, res) => {
  if (!DOMINIOS_PERMITIDOS.includes(req.query.dominio)) {
    return res.status(400).end();
  }
  try {
    const respuesta = await axios.get(`https://${req.query.dominio}/favicon.ico`, { responseType: 'arraybuffer', maxRedirects: 0 });
    res.type('image/x-icon').send(respuesta.data);
  } catch (err) {
    res.status(404).end();
  }
});

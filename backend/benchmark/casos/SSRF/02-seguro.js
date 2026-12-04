// caso: solo descarga por https desde hosts de una lista, sin seguir redirecciones
const express = require('express');
const axios = require('axios');

const app = express();
const HOSTS_PERMITIDOS = ['api.github.com', 'es.wikipedia.org'];

app.get('/vista-previa', async (req, res) => {
  const texto = String(req.query.url);
  const url = URL.canParse(texto) ? new URL(texto) : null;
  if (!url || url.protocol !== 'https:' || !HOSTS_PERMITIDOS.includes(url.hostname)) {
    return res.status(400).json({ error: 'URL no permitida' });
  }
  try {
    const respuesta = await axios.get(url.href, { maxRedirects: 0, timeout: 5000 });
    res.json({ estado: respuesta.status, contenido: respuesta.data });
  } catch (err) {
    res.status(502).json({ error: 'No se pudo descargar la URL' });
  }
});

// caso: una función auxiliar descarga la imagen de la URL que recibe y la ruta le pasa req.body.imagenUrl
// limitacion: la URL llega a axios.get como parámetro de otra función y hoy no se sigue el dato de una variable a otra
const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

async function descargarImagen(url) {
  const respuesta = await axios.get(url, { responseType: 'arraybuffer' });
  return respuesta.data;
}

app.post('/perfil/foto', async (req, res) => {
  const imagen = await descargarImagen(req.body.imagenUrl).catch(() => null);
  if (!imagen) return res.status(400).json({ error: 'No se pudo usar esa imagen' });
  res.json({ ok: true, bytes: imagen.length });
});

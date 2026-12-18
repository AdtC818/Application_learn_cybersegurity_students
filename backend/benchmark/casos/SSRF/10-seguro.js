// caso: la misma función valida https y un host permitido antes de descargar, sin redirecciones
const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());
const HOSTS_IMAGENES = ['i.imgur.com', 'images.unsplash.com'];

async function descargarImagen(texto) {
  const url = URL.canParse(texto) ? new URL(texto) : null;
  if (!url || url.protocol !== 'https:' || !HOSTS_IMAGENES.includes(url.hostname)) return null;
  const respuesta = await axios.get(url.href, { responseType: 'arraybuffer', maxRedirects: 0 });
  return respuesta.data;
}

app.post('/perfil/foto', async (req, res) => {
  const imagen = await descargarImagen(String(req.body.imagenUrl)).catch(() => null);
  if (!imagen) return res.status(400).json({ error: 'No se pudo usar esa imagen' });
  res.json({ ok: true, bytes: imagen.length });
});

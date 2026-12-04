// caso: la misma ruta, pero solo acepta secciones de una lista y opciones que ya existen
const express = require('express');

const app = express();
app.use(express.json());

const ajustes = { tema: { color: 'claro' }, idioma: { codigo: 'es' } };
const SECCIONES = ['tema', 'idioma'];

app.post('/ajustes', (req, res) => {
  const { seccion, opcion, valor } = req.body;
  if (!SECCIONES.includes(seccion) || !Object.hasOwn(ajustes[seccion], opcion)) {
    return res.status(400).json({ error: 'Ajuste no válido' });
  }
  ajustes[seccion][opcion] = String(valor);
  res.json(ajustes);
});

app.listen(3000);

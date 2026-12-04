// caso: resuelve la ruta y comprueba que sigue dentro de uploads antes de leer
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const CARPETA_UPLOADS = path.resolve(__dirname, 'uploads');

app.get('/descargar', (req, res) => {
  const ruta = path.resolve(CARPETA_UPLOADS, String(req.query.archivo));
  if (!ruta.startsWith(CARPETA_UPLOADS + path.sep)) {
    return res.status(400).send('Archivo no válido');
  }
  fs.readFile(ruta, (err, contenido) => {
    if (err) return res.status(404).send('No encontrado');
    res.send(contenido);
  });
});

app.listen(3000);

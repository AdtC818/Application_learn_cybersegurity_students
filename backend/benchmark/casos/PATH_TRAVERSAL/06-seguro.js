// caso: el mismo endpoint usa res.sendFile con la opción root, que rechaza rutas con ..
const express = require('express');
const path = require('path');

const app = express();
const CARPETA_UPLOADS = path.join(__dirname, 'uploads');

app.get('/archivos', (req, res) => {
  const nombre = String(req.query.archivo);
  res.sendFile(nombre, { root: CARPETA_UPLOADS });
});

app.listen(3000);

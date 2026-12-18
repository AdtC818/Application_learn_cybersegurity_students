// caso: arma con path.join y req.query.archivo una ruta en una variable y la manda con res.sendFile
// limitacion: la ruta pasa por una variable y usa path.join(__dirname, ...), dos formas que hoy no se detectan
const express = require('express');
const path = require('path');

const app = express();

app.get('/archivos', (req, res) => {
  const ruta = path.join(__dirname, 'uploads', req.query.archivo);
  res.sendFile(ruta);
});

app.listen(3000);

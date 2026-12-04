// caso: res.send devuelve HTML con req.query.nombre sin escapar (XSS reflejado)
// limitacion: XSS reflejado con res.send; hoy el analizador no reconoce esta forma
const express = require('express');

const app = express();

app.get('/saludo', (req, res) => {
  res.send('<h1>Hola ' + req.query.nombre + '</h1>');
});

app.listen(3000);

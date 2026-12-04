// caso: el mismo saludo, escapando el nombre con escape-html antes de armar el HTML
const express = require('express');
const escapeHtml = require('escape-html');

const app = express();

app.get('/saludo', (req, res) => {
  res.send('<h1>Hola ' + escapeHtml(req.query.nombre) + '</h1>');
});

app.listen(3000);

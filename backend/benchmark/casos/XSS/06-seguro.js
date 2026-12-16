// caso: el mismo comentario escapado con escape-html antes de armar el HTML
const express = require('express');
const escapeHtml = require('escape-html');

const app = express();
app.use(express.urlencoded({ extended: false }));

app.post('/comentarios', (req, res) => {
  const html = '<p>Gracias por tu comentario:</p><blockquote>' + escapeHtml(req.body.comentario) + '</blockquote>';
  res.send(html);
});

app.listen(3000);

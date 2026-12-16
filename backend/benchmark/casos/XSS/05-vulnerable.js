// caso: guarda en una variable el HTML con req.body.comentario y lo manda con res.send
// limitacion: el HTML pasa por una variable y sale por res.send, una forma que hoy no se detecta
const express = require('express');

const app = express();
app.use(express.urlencoded({ extended: false }));

app.post('/comentarios', (req, res) => {
  const html = '<p>Gracias por tu comentario:</p><blockquote>' + req.body.comentario + '</blockquote>';
  res.send(html);
});

app.listen(3000);

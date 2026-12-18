// caso: lee un archivo concatenando req.query.archivo a la carpeta uploads
const express = require('express');
const fs = require('fs');

const app = express();

app.get('/descargar', (req, res) => {
  fs.readFile('uploads/' + req.query.archivo, (err, contenido) => {
    if (err) return res.status(404).send('No encontrado');
    res.send(contenido);
  });
});

app.listen(3000);

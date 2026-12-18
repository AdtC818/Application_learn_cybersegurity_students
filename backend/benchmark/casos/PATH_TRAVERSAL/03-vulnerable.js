// caso: sirve PDFs concatenando req.params.nombre a la carpeta documentos
const express = require('express');
const fs = require('fs');

const app = express();

app.get('/documentos/:nombre', (req, res) => {
  const stream = fs.createReadStream('./documentos/' + req.params.nombre);
  stream.on('error', () => res.status(404).end());
  res.type('application/pdf');
  stream.pipe(res);
});

app.listen(3000);

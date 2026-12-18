// caso: el mismo endpoint valida el nombre con /^[\w-]+\.pdf$/ antes de leer
const express = require('express');
const fs = require('fs');

const app = express();

app.get('/documentos/:nombre', (req, res) => {
  if (!/^[\w-]+\.pdf$/.test(req.params.nombre)) {
    return res.status(400).send('Nombre no válido');
  }
  const stream = fs.createReadStream('./documentos/' + req.params.nombre);
  stream.on('error', () => res.status(404).end());
  res.type('application/pdf');
  stream.pipe(res);
});

app.listen(3000);

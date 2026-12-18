// caso: lee una plantilla con un template literal que lleva req.query.plantilla
const express = require('express');
const fs = require('fs');

const app = express();

app.get('/plantilla', (req, res) => {
  fs.readFile(`./plantillas/${req.query.plantilla}`, 'utf8', (err, contenido) => {
    if (err) return res.status(404).send('No existe esa plantilla');
    res.type('text/plain').send(contenido);
  });
});

app.listen(3000);

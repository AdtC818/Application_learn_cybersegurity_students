// caso: calcula el espacio de la carpeta de un usuario con exec y un template literal que lleva req.params.usuario
const express = require('express');
const { exec } = require('child_process');

const app = express();

app.get('/espacio/:usuario', (req, res) => {
  exec(`du -sh ./uploads/${req.params.usuario}`, (err, stdout) => {
    if (err) return res.status(500).send('No se pudo calcular');
    res.type('text/plain').send(stdout);
  });
});

app.listen(3000);

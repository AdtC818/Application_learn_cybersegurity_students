// caso: el mismo cálculo con execFile, sin shell, y el usuario validado con una expresión regular
const express = require('express');
const path = require('path');
const { execFile } = require('child_process');

const app = express();

app.get('/espacio/:usuario', (req, res) => {
  if (!/^[a-z0-9_]+$/i.test(req.params.usuario)) {
    return res.status(400).send('Usuario no válido');
  }
  execFile('du', ['-sh', path.join('uploads', req.params.usuario)], (err, stdout) => {
    if (err) return res.status(500).send('No se pudo calcular');
    res.type('text/plain').send(stdout);
  });
});

app.listen(3000);

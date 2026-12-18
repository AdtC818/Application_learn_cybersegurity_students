// caso: borra un archivo con carpeta y archivo desestructurados de req.query y path.join
// limitacion: los datos llegan en variables desestructuradas y la ruta usa path.join(__dirname, ...), formas que hoy no se detectan
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();

app.delete('/archivos', (req, res) => {
  const { carpeta, archivo } = req.query;
  fs.unlink(path.join(__dirname, 'uploads', carpeta, archivo), (err) => {
    if (err) return res.status(404).json({ error: 'No se pudo borrar' });
    res.json({ ok: true });
  });
});

app.listen(3000);

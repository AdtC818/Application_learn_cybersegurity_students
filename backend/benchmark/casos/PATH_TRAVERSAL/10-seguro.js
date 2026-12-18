// caso: el mismo borrado valida carpeta y archivo con expresiones regulares antes de armar la ruta
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();

app.delete('/archivos', (req, res) => {
  const { carpeta, archivo } = req.query;
  if (!/^[a-z0-9_-]+$/i.test(carpeta) || !/^[\w-]+\.(png|jpg)$/.test(archivo)) {
    return res.status(400).json({ error: 'Nombre no válido' });
  }
  fs.unlink(path.join(__dirname, 'uploads', carpeta, archivo), (err) => {
    if (err) return res.status(404).json({ error: 'No se pudo borrar' });
    res.json({ ok: true });
  });
});

app.listen(3000);

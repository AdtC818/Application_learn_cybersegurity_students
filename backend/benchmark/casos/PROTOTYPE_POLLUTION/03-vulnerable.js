// caso: guarda la cantidad en carritos[usuarioId][productoId] con claves que vienen de la petición
// limitacion: asignación anidada con claves del usuario (obj[a][b] = valor); hoy el analizador no reconoce esta forma
const express = require('express');

const app = express();
app.use(express.json());

const carritos = {};

app.post('/carritos/:usuarioId', (req, res) => {
  carritos[req.params.usuarioId] = carritos[req.params.usuarioId] || {};
  carritos[req.params.usuarioId][req.body.productoId] = Number(req.body.cantidad);
  res.json(carritos[req.params.usuarioId]);
});

app.listen(3000);

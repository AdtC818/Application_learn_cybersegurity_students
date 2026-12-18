// caso: los mismos carritos guardados en un Map, donde las claves son entradas y no propiedades del objeto
const express = require('express');

const app = express();
app.use(express.json());

const carritos = new Map();

app.post('/carritos/:usuarioId', (req, res) => {
  if (!carritos.has(req.params.usuarioId)) carritos.set(req.params.usuarioId, new Map());
  const carrito = carritos.get(req.params.usuarioId);
  carrito.set(String(req.body.productoId), Number(req.body.cantidad));
  res.json(Object.fromEntries(carrito));
});

app.listen(3000);

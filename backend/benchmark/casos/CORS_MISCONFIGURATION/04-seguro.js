// caso: el mismo middleware solo devuelve el Origin si está en la lista de orígenes permitidos
const express = require('express');

const app = express();
const ORIGENES = ['https://mi-tienda.example.com', 'https://admin.mi-tienda.example.com'];

app.use((req, res, next) => {
  const origen = req.headers.origin;
  if (ORIGENES.includes(origen)) {
    res.header('Access-Control-Allow-Origin', origen);
    res.header('Access-Control-Allow-Credentials', 'true');
  }
  res.vary('Origin');
  next();
});

app.get('/api/pedidos', (req, res) => {
  res.json({ pedidos: req.user.pedidos });
});

// caso: un middleware propio devuelve el Origin de la petición y además permite credenciales
const express = require('express');

const app = express();

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin);
  res.header('Access-Control-Allow-Credentials', 'true');
  next();
});

app.get('/api/pedidos', (req, res) => {
  res.json({ pedidos: req.user.pedidos });
});

app.listen(3000);

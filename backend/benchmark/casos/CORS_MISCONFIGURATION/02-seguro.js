// caso: cors solo permite el dominio del frontend, con cookies
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors({ origin: ['https://mi-frontend.example.com'], credentials: true }));

app.get('/api/perfil', (req, res) => {
  res.json({ id: req.user.id, nombre: req.user.nombre });
});

app.listen(3000);

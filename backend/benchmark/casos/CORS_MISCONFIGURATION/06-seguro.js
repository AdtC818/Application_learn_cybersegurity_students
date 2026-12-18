// caso: las mismas opciones en una variable, con origin igual a una lista de dominios
const express = require('express');
const cors = require('cors');

const app = express();
const opcionesCors = {
  origin: ['https://mi-tienda.example.com', 'https://admin.mi-tienda.example.com'],
  credentials: true,
};

app.use(cors(opcionesCors));

app.get('/api/perfil', (req, res) => {
  res.json({ id: req.user.id, nombre: req.user.nombre });
});

app.listen(3000);

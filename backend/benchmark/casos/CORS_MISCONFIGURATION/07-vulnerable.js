// caso: valida el origen con un RegExp armado con template literal que deja pasar https://mi-tiendaxexample.com
// limitacion: el error está en la lógica de la expresión regular (punto sin escapar, sin ancla al inicio) y no en un valor fijo como origin: true
const express = require('express');
const cors = require('cors');

const app = express();
const DOMINIO = 'mi-tienda.example.com';

app.use(cors({
  origin: (origin, callback) => callback(null, !origin || new RegExp(`${DOMINIO}$`).test(origin)),
  credentials: true,
}));

app.get('/api/perfil', (req, res) => {
  res.json({ id: req.user.id, nombre: req.user.nombre });
});

app.listen(3000);

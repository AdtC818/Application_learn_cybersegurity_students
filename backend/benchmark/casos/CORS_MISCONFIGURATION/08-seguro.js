// caso: compara el origen con un Set de orígenes exactos armados con template literals
const express = require('express');
const cors = require('cors');

const app = express();
const DOMINIO = 'mi-tienda.example.com';
const ORIGENES = new Set([`https://${DOMINIO}`, `https://admin.${DOMINIO}`]);

app.use(cors({
  origin: (origin, callback) => callback(null, !origin || ORIGENES.has(origin)),
  credentials: true,
}));

app.get('/api/perfil', (req, res) => {
  res.json({ id: req.user.id, nombre: req.user.nombre });
});

app.listen(3000);

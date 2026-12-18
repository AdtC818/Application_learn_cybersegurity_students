// caso: la misma función auxiliar solo acepta orígenes de la lista
const express = require('express');
const cors = require('cors');

const app = express();
const ORIGENES = ['https://mi-tienda.example.com', 'https://admin.mi-tienda.example.com'];

function permitirOrigen(origin, callback) {
  callback(null, !origin || ORIGENES.includes(origin));
}

app.use(cors({ origin: permitirOrigen, credentials: true }));

app.get('/api/perfil', (req, res) => {
  res.json({ id: req.user.id, nombre: req.user.nombre });
});

app.listen(3000);

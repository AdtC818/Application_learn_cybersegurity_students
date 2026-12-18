// caso: una función auxiliar decide el origen de cors y acepta cualquiera, con credenciales
// limitacion: la decisión de aceptar cualquier origen está dentro de una función y no como valor fijo en origin
const express = require('express');
const cors = require('cors');

const app = express();

function permitirOrigen(origin, callback) {
  callback(null, true);
}

app.use(cors({ origin: permitirOrigen, credentials: true }));

app.get('/api/perfil', (req, res) => {
  res.json({ id: req.user.id, nombre: req.user.nombre });
});

app.listen(3000);

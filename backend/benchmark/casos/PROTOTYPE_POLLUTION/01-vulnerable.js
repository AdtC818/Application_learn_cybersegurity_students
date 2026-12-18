// caso: actualiza ajustes[seccion][opcion] con claves que vienen de req.body (seccion = "__proto__")
// limitacion: la contaminación está en una asignación anidada (obj[a][b] = valor); hoy el analizador no reconoce esta forma
const express = require('express');

const app = express();
app.use(express.json());

const ajustes = { tema: { color: 'claro' }, idioma: { codigo: 'es' } };

app.post('/ajustes', (req, res) => {
  ajustes[req.body.seccion][req.body.opcion] = req.body.valor;
  res.json(ajustes);
});

app.listen(3000);

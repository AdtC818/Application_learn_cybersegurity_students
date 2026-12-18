// caso: pasa seccion y clave de req.body a variables y luego asigna ajustes[seccion][clave]
// limitacion: asignación anidada y además las claves pasan por variables; hoy el analizador no reconoce esta forma
const express = require('express');

const app = express();
app.use(express.json());

const ajustes = { tema: { color: 'claro' }, notificaciones: { correo: true } };

app.put('/ajustes', (req, res) => {
  const seccion = req.body.seccion;
  const clave = req.body.clave;
  ajustes[seccion][clave] = req.body.valor;
  res.json(ajustes);
});

app.listen(3000);

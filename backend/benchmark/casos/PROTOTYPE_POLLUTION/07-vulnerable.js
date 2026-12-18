// caso: arma una ruta con template literal desde req.body y la recorre para asignar el valor al final
// limitacion: las claves dinámicas se asignan dentro de un for (asignación anidada); hoy el analizador no reconoce esta forma
const express = require('express');

const app = express();
app.use(express.json());

const config = { correo: { remitente: 'avisos' }, interfaz: { idioma: 'es' } };

app.post('/config', (req, res) => {
  const partes = `${req.body.seccion}.${req.body.opcion}`.split('.');
  let actual = config;
  for (const parte of partes.slice(0, -1)) {
    actual[parte] = actual[parte] || {};
    actual = actual[parte];
  }
  actual[partes[partes.length - 1]] = req.body.valor;
  res.json(config);
});

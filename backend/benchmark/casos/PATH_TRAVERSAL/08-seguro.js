// caso: la plantilla sale de un mapa de nombres permitidos y solo eso va en el template literal
const express = require('express');
const fs = require('fs');

const app = express();
const PLANTILLAS = { bienvenida: 'bienvenida.txt', recordatorio: 'recordatorio.txt' };

app.get('/plantilla', (req, res) => {
  const clave = String(req.query.plantilla);
  if (!Object.hasOwn(PLANTILLAS, clave)) {
    return res.status(404).send('No existe esa plantilla');
  }
  fs.readFile(`./plantillas/${PLANTILLAS[clave]}`, 'utf8', (err, contenido) => {
    if (err) return res.status(500).send('No se pudo leer la plantilla');
    res.type('text/plain').send(contenido);
  });
});

app.listen(3000);

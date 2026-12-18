// caso: una función mezclar recursiva copia req.body sobre el perfil sin revisar las claves
const express = require('express');
const app = express();
app.use(express.json());
const perfil = { nombre: 'Ana', preferencias: { tema: 'claro' } };

function mezclar(destino, origen) {
  for (const clave in origen) {
    if (typeof origen[clave] === 'object' && origen[clave] !== null) {
      destino[clave] = mezclar(destino[clave] || {}, origen[clave]);
    } else {
      destino[clave] = origen[clave];
    }
  }
  return destino;
}

app.patch('/perfil', (req, res) => {
  res.json(mezclar(perfil, req.body));
});

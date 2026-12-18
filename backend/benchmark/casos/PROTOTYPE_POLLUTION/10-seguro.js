// caso: la misma mezclar usa Object.keys, salta __proto__, constructor y prototype y solo baja por propiedades propias
const express = require('express');
const app = express();
app.use(express.json());
const perfil = { nombre: 'Ana', preferencias: { tema: 'claro' } };

function mezclar(destino, origen) {
  for (const clave of Object.keys(origen)) {
    if (['__proto__', 'constructor', 'prototype'].includes(clave)) continue;
    if (typeof origen[clave] === 'object' && origen[clave] !== null) {
      destino[clave] = mezclar(Object.hasOwn(destino, clave) ? destino[clave] : {}, origen[clave]);
    } else {
      destino[clave] = origen[clave];
    }
  }
  return destino;
}
app.patch('/perfil', (req, res) => {
  res.json(mezclar(perfil, req.body));
});

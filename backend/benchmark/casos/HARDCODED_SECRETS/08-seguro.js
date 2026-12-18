// caso: el mismo URI de MongoDB arma el usuario y la contraseña con variables de entorno
const mongoose = require('mongoose');

const HOST = process.env.MONGO_HOST || 'localhost';
const uri = `mongodb://${process.env.MONGO_USER}:${process.env.MONGO_PASS}@${HOST}:27017/tienda?authSource=admin`;

mongoose.connect(uri)
  .then(() => console.log('Conectado a MongoDB'))
  .catch(() => console.error('No se pudo conectar a MongoDB'));

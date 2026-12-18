// caso: el usuario y la contraseña de MongoDB van escritos dentro de un template literal
const mongoose = require('mongoose');

const HOST = process.env.MONGO_HOST || 'localhost';
const uri = `mongodb://admin:SuperClave2024@${HOST}:27017/tienda?authSource=admin`;

mongoose.connect(uri)
  .then(() => console.log('Conectado a MongoDB'))
  .catch(() => console.error('No se pudo conectar a MongoDB'));

// caso: una función auxiliar crea el transporte de nodemailer con la contraseña escrita en el código
const nodemailer = require('nodemailer');

function crearTransporte() {
  return nodemailer.createTransport({
    host: 'smtp.mi-tienda.example.com',
    port: 587,
    auth: { user: 'avisos', pass: 'Avisos#2024' },
  });
}

async function enviarBienvenida(correo) {
  await crearTransporte().sendMail({ from: 'avisos@mi-tienda.example.com', to: correo, subject: 'Bienvenido', text: 'Gracias por registrarte.' });
}

module.exports = { enviarBienvenida };

// caso: la misma función auxiliar toma el usuario y la contraseña del SMTP de variables de entorno
const nodemailer = require('nodemailer');

function crearTransporte() {
  return nodemailer.createTransport({
    host: 'smtp.mi-tienda.example.com',
    port: 587,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

async function enviarBienvenida(correo) {
  await crearTransporte().sendMail({ from: 'avisos@mi-tienda.example.com', to: correo, subject: 'Bienvenido', text: 'Gracias por registrarte.' });
}

module.exports = { enviarBienvenida };

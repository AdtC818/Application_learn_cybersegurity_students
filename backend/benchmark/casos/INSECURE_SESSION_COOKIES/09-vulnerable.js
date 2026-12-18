// caso: una función auxiliar configura express-session sin secure, así que la cookie también viaja por HTTP
const session = require('express-session');

function configurarSesion(app) {
  app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 },
  }));
}

module.exports = { configurarSesion };

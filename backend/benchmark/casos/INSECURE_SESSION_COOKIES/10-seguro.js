// caso: la misma función configura express-session con secure, httpOnly, sameSite y trust proxy
const session = require('express-session');

function configurarSesion(app) {
  app.set('trust proxy', 1);
  app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: true, httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 },
  }));
}

module.exports = { configurarSesion };

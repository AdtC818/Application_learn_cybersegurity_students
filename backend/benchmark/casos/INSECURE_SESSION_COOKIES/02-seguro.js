// caso: express-session con httpOnly, secure y sameSite en la cookie de sesión
const express = require('express');
const session = require('express-session');

const app = express();
app.set('trust proxy', 1);
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 60 * 60 * 1000 },
}));

app.get('/', (req, res) => {
  res.send('Sesión iniciada');
});

app.listen(3000);

// caso: express-session con la cookie de sesión sin httpOnly ni secure
const express = require('express');
const session = require('express-session');

const app = express();
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: false, secure: false },
}));

app.get('/', (req, res) => {
  res.send('Sesión iniciada');
});

app.listen(3000);

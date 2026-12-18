// caso: el mismo ping con execFile, sin shell, y el host validado con una expresión regular
const express = require('express');
const { execFile } = require('child_process');

const app = express();

app.get('/ping', (req, res) => {
  const host = String(req.query.host);
  if (!/^[a-z0-9][a-z0-9.-]*$/i.test(host)) {
    return res.status(400).send('Host no válido');
  }
  execFile('ping', ['-c', '1', host], (err, stdout) => {
    if (err) return res.status(500).send('El ping falló');
    res.type('text/plain').send(stdout);
  });
});

app.listen(3000);

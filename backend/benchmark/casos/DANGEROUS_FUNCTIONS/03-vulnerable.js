// caso: hace ping al host que llega en req.query.host con exec
const express = require('express');
const { exec } = require('child_process');

const app = express();

app.get('/ping', (req, res) => {
  exec('ping -c 1 ' + req.query.host, (err, stdout) => {
    if (err) return res.status(500).send('El ping falló');
    res.type('text/plain').send(stdout);
  });
});

app.listen(3000);

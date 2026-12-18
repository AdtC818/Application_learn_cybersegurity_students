// caso: endpoint para probar un webhook que hace fetch a req.body.webhookUrl
const express = require('express');

const app = express();
app.use(express.json());

app.post('/webhooks/probar', async (req, res) => {
  try {
    const respuesta = await fetch(req.body.webhookUrl, { method: 'POST', body: JSON.stringify({ prueba: true }) });
    res.json({ estado: respuesta.status });
  } catch (err) {
    res.status(502).json({ error: 'No se pudo contactar el webhook' });
  }
});

app.listen(3000);

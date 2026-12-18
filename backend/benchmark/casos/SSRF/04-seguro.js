// caso: el mismo webhook solo acepta https hacia hooks.slack.com y no sigue redirecciones
const express = require('express');

const app = express();
app.use(express.json());

app.post('/webhooks/probar', async (req, res) => {
  const texto = String(req.body.webhookUrl);
  const url = URL.canParse(texto) ? new URL(texto) : null;
  if (!url || url.protocol !== 'https:' || url.hostname !== 'hooks.slack.com') {
    return res.status(400).json({ error: 'Webhook no permitido' });
  }
  try {
    const respuesta = await fetch(url, { method: 'POST', body: JSON.stringify({ prueba: true }), redirect: 'error' });
    res.json({ estado: respuesta.status });
  } catch (err) {
    res.status(502).json({ error: 'No se pudo contactar el webhook' });
  }
});

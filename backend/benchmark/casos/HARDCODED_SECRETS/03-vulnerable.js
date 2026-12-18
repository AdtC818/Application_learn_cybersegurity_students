// caso: la contraseña de MySQL está escrita en la configuración del pool
const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'Root2024!',
  database: 'tienda',
});

app.get('/productos', async (req, res) => {
  const [filas] = await pool.query('SELECT id, nombre, precio FROM productos');
  res.json(filas);
});

app.listen(3000);

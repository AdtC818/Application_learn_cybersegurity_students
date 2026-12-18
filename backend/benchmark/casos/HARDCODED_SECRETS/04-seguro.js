// caso: el mismo pool toma el host, el usuario y la contraseña de variables de entorno
const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: 'tienda',
});

app.get('/productos', async (req, res) => {
  const [filas] = await pool.query('SELECT id, nombre, precio FROM productos');
  res.json(filas);
});

app.listen(3000);

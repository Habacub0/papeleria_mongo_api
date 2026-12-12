// Aquí configuramos Express para recibir JSON y servir la página de public.
// También registramos las rutas de la API y, al final, el manejo de errores.
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGEN || '*' }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/api/salud', (req, res) => {
  res.json({ ok: true, mensaje: 'API Papelería funcionando' });
});
app.use('/api/categorias', require('./routes/categorias'));
app.use('/api/productos', require('./routes/productos'));
app.use('/api/auth', require('./routes/auth'));
const { noEncontrado, manejarErrores } = require('./middlewares/errores');
module.exports = app;
app.use('/api/clientes', require('./routes/clientes'));
app.use('/api/ventas', require('./routes/ventas'));
app.use(noEncontrado);
app.use(manejarErrores);
// Este archivo lee la configuración de .env y conecta la API a MongoDB.
// Cuando la conexión está lista, inicia el servidor en el puerto configurado.
require('dotenv').config();

const app = require('./src/app');
const conectarDB = require('./src/config/db');

const PORT = process.env.PORT || 3000;

 
conectarDB().then(() => {
  app.listen(PORT, () => console.log(`API lista en http://localhost:${PORT}`));
});
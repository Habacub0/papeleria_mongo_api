// Mongoose usa MONGO_URI para conectarse a la base papeleria.
const mongoose = require('mongoose');

async function conectarDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Conectado a MongoDB');
  } catch (error) {
    console.error('No se pudo conectar a MongoDB:', error.message);
    // Detener el arranque si falla la conexión con MongoDB.
    process.exit(1);
  }
}

module.exports = conectarDB;
// Una categoría necesita un nombre único y puede tener una descripción.
// El modelo trabaja con la colección categorias que creamos en la AHD1.
const { Schema, model } = require('mongoose');

const categoriaSchema = new Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    unique: true,
    trim: true
  },
  descripcion: {
    type: String,
    trim: true,
    default: ''
  }
}, { timestamps: true });

module.exports = model('Categoria', categoriaSchema, 'categorias');
// El precio no puede ser negativo y el stock debe ser un entero mayor o igual a cero.
// categoria_id guarda el identificador de la categoría a la que pertenece el producto.
const { Schema, model } = require('mongoose');

const productoSchema = new Schema({
  codigo: {
    type: String,
    required: [true, 'El código es obligatorio'],
    unique: true,
    trim: true,
    uppercase: true
  },
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true
  },
  precio: {
    type: Number,
    required: [true, 'El precio es obligatorio'],
    min: [0, 'El precio no puede ser negativo']
  },
  stock: {
    type: Number,
    default: 0,
    min: [0, 'El stock no puede ser negativo'],
    validate: {
      validator: Number.isInteger,
      message: 'El stock debe ser un número entero'
    }
  },
  categoria_id: {
    type: Schema.Types.ObjectId,
    ref: 'Categoria',
    required: [true, 'La categoría es obligatoria']
  },
  imagen: {
  type: String,
  default: ''
  },
  activo: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = model('Producto', productoSchema, 'productos');
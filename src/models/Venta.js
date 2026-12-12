const { Schema, model } = require('mongoose');

// Cada venta guarda dentro de items el detalle de sus productos.
const itemSchema = new Schema({
  producto_id: {
    type: Schema.Types.ObjectId,
    ref: 'Producto',
    required: true
  },
  nombre: String,
  cantidad: { type: Number, required: true, min: 1 },
  precio: Number,
  subtotal: Number
}, { _id: false });

const ventaSchema = new Schema({
  cliente_id: {
    type: Schema.Types.ObjectId,
    ref: 'Cliente',
    required: [true, 'El cliente es obligatorio']
  },
  vendedor: {
    type: Schema.Types.ObjectId,
    ref: 'Usuario'
  },
  items: {
    type: [itemSchema],
    validate: [items => items.length > 0, 'La venta necesita al menos un producto']
  },
  total: { type: Number, default: 0 },
  fecha: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = model('Venta', ventaSchema, 'ventas');
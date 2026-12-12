const { Schema, model } = require('mongoose');

const clienteSchema = new Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true
  },
  nit: {
    type: String,
    default: 'CF',
    trim: true,
    uppercase: true
  },
  telefono: {
    type: String,
    trim: true,
    default: ''
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    default: ''
  }
}, { timestamps: true });

module.exports = model('Cliente', clienteSchema, 'clientes');
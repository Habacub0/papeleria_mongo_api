const { Schema, model } = require('mongoose');
const bcrypt = require('bcryptjs');

const usuarioSchema = new Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'El correo es obligatorio'],
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    minlength: [8, 'Mínimo 8 caracteres'],
    select: false
  },
  rol: {
    type: String,
    enum: ['admin', 'vendedor'],
    default: 'vendedor'
  }
}, { timestamps: true });

// Convertir la contraseña en hash antes de guardarla.
usuarioSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Comprobar la contraseña ingresada contra el hash guardado.
usuarioSchema.methods.compararPassword = function (texto) {
  return bcrypt.compare(texto, this.password);
};

module.exports = model('Usuario', usuarioSchema, 'usuarios');
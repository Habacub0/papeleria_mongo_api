const Cliente = require('../models/Cliente');

// Listar los clientes ordenados por nombre.
exports.listar = async (req, res, next) => {
  try {
    const clientes = await Cliente.find().sort({ nombre: 1 });
    res.json({ ok: true, total: clientes.length, datos: clientes });
  } catch (error) {
    next(error);
  }
};

// Guardar un cliente nuevo y devolver los datos registrados.
exports.crear = async (req, res, next) => {
  try {
    const cliente = await Cliente.create(req.body);
    res.status(201).json({ ok: true, datos: cliente });
  } catch (error) {
    next(error);
  }
};
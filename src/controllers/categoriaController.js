const Categoria = require('../models/Categoria');
const Producto = require('../models/Producto');

// Listar las categorías ordenadas por nombre
exports.listar = async (req, res, next) => {
  try {
    const categorias = await Categoria.find().sort({ nombre: 1 });
    res.json({ ok: true, total: categorias.length, datos: categorias });
  } catch (err) {
    next(err);
  }
};

// Buscar una categoría por su identificador
exports.obtener = async (req, res, next) => {
  try {
    const categoria = await Categoria.findById(req.params.id);
    if (!categoria) {
      return res.status(404).json({ ok: false, error: 'Categoría no encontrada' });
    }

    res.json({ ok: true, datos: categoria });
  } catch (err) {
    next(err);
  }
};

// Crear una categoría con los datos de la solicitud
exports.crear = async (req, res, next) => {
  try {
    const categoria = await Categoria.create(req.body);
    res.status(201).json({ ok: true, datos: categoria });
  } catch (err) {
    next(err);
  }
};

// Actualizar una categoría y aplicar las validaciones del modelo
exports.actualizar = async (req, res, next) => {
  try {
    const categoria = await Categoria.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!categoria) {
      return res.status(404).json({ ok: false, error: 'Categoría no encontrada' });
    }

    res.json({ ok: true, datos: categoria });
  } catch (err) {
    next(err);
  }
};

// Eliminar una categoría cuando no tenga productos asociados
exports.eliminar = async (req, res, next) => {
  try {
    const enUso = await Producto.countDocuments({ categoria_id: req.params.id });

    if (enUso > 0) {
      return res.status(409).json({
        ok: false,
        error: `La categoría tiene ${enUso} producto(s)`
      });
    }

    const categoria = await Categoria.findByIdAndDelete(req.params.id);
    if (!categoria) {
      return res.status(404).json({ ok: false, error: 'Categoría no encontrada' });
    }

    res.status(204).end();
  } catch (err) {
    next(err);
  }
};
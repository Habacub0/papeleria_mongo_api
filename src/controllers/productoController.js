const Producto = require('../models/Producto');
const { rm } = require('node:fs/promises');

// Listar productos y aplicar los filtros que lleguen en la URL
exports.listar = async (req, res, next) => {
  try {
    // Incluye los productos de la AHD1, cuyo campo activo todavía no existe
    const filtro = { activo: { $ne: false } };

    if (req.query.q) {
      filtro.nombre = { $regex: req.query.q, $options: 'i' };
    }

    if (req.query.categoria) {
      filtro.categoria_id = req.query.categoria;
    }

    const productos = await Producto.find(filtro)
      .populate('categoria_id', 'nombre')
      .sort({ nombre: 1 });

    res.json({ ok: true, total: productos.length, datos: productos });
  } catch (err) {
    next(err);
  }
};

// Buscar un producto por su identificador
exports.obtener = async (req, res, next) => {
  try {
    const producto = await Producto.findById(req.params.id)
      .populate('categoria_id', 'nombre');

    if (!producto) {
      return res.status(404).json({ ok: false, error: 'Producto no encontrado' });
    }

    res.json({ ok: true, datos: producto });
  } catch (err) {
    next(err);
  }
};

// Crear un producto con los datos de la solicitud
exports.crear = async (req, res, next) => {
  try {
    const producto = await Producto.create(req.body);
    res.status(201).json({ ok: true, datos: producto });
  } catch (err) {
    next(err);
  }
};

// Actualizar un producto y aplicar las validaciones del modelo
exports.actualizar = async (req, res, next) => {
  try {
    const producto = await Producto.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!producto) {
      return res.status(404).json({ ok: false, error: 'Producto no encontrado' });
    }

    res.json({ ok: true, datos: producto });
  } catch (err) {
    next(err);
  }
};

// Eliminar un producto por su identificador
exports.eliminar = async (req, res, next) => {
  try {
    const producto = await Producto.findByIdAndDelete(req.params.id);

    if (!producto) {
      return res.status(404).json({ ok: false, error: 'Producto no encontrado' });
    }

    res.status(204).end();
  } catch (err) {
    next(err);
  }
};
// Guardar en el producto la ruta de la imagen recibida por Multer.
exports.subirImagen = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      ok: false,
      error: 'Adjunta una imagen en el campo "imagen"'
    });
  }

  let producto;
  try {
    producto = await Producto.findByIdAndUpdate(
      req.params.id,
      { imagen: `/uploads/${req.file.filename}` },
      { new: true }
    );

    if (!producto) {
      const error = new Error('Producto no encontrado');
      error.status = 404;
      throw error;
    }
  } catch (error) {
    // Limpiar el archivo recién subido si no pudo vincularse.
    await rm(req.file.path, { force: true }).catch(console.error);
    return next(error);
  }

  res.json({ ok: true, datos: producto });
};
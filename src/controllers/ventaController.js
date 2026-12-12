const Venta = require('../models/Venta');
const Producto = require('../models/Producto');
const Cliente = require('../models/Cliente');

// Consultar las ventas más recientes y mostrar el nombre y NIT del cliente.
exports.listar = async (req, res, next) => {
  try {
    const ventas = await Venta.find()
      .populate('cliente_id', 'nombre nit')
      .sort({ fecha: -1 });

    res.json({ ok: true, total: ventas.length, datos: ventas });
  } catch (error) {
    next(error);
  }
};

exports.crear = async (req, res, next) => {
  const descontados = [];
  let venta;

  try {
    const { cliente_id, items } = req.body ?? {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(422).json({
        ok: false,
        error: 'La venta necesita al menos un producto'
      });
    }

    const solicitud = items.map(item => {
      const cantidad = Number(item?.cantidad);

      if (!Number.isSafeInteger(cantidad) || cantidad < 1) {
        const error = new Error('Cada cantidad debe ser un entero mayor que 0');
        error.status = 422;
        throw error;
      }

      return { producto_id: item.producto_id, cantidad };
    });

    if (!(await Cliente.exists({ _id: cliente_id }))) {
      return res.status(404).json({ ok: false, error: 'Cliente no encontrado' });
    }

    const detalle = [];

    for (const { producto_id, cantidad } of solicitud) {
      // Comprobar y descontar existencias en una sola operación por producto.
      const producto = await Producto.findOneAndUpdate(
        { _id: producto_id, activo: { $ne: false }, stock: { $gte: cantidad } },
        { $inc: { stock: -cantidad } },
        { new: true }
      );

      if (!producto) {
        const error = new Error(`El producto ${producto_id} no existe o no tiene stock suficiente`);
        error.status = 409;
        throw error;
      }

      descontados.push({ id: producto._id, cantidad });
      detalle.push({
        producto_id: producto._id,
        nombre: producto.nombre,
        cantidad,
        precio: producto.precio,
        subtotal: Number((producto.precio * cantidad).toFixed(2))
      });
    }

    const total = Number(detalle.reduce((suma, item) => suma + item.subtotal, 0).toFixed(2));
    venta = await Venta.create({
      cliente_id,
      vendedor: req.usuario.id,
      items: detalle,
      total
    });
  } catch (error) {
    // Intentar devolver todas las unidades descontadas, aunque alguna devolución falle.
    const devoluciones = await Promise.allSettled(
      descontados.map(({ id, cantidad }) =>
        Producto.updateOne({ _id: id }, { $inc: { stock: cantidad } })
      )
    );

    if (devoluciones.some(resultado =>
      resultado.status === 'rejected' || resultado.value.matchedCount !== 1
    )) {
      return next(new Error('La devolución de stock quedó incompleta', { cause: error }));
    }

    return next(error);
  }

  res.status(201).json({ ok: true, datos: venta });
};
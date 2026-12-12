// Devuelve 404 si la ruta no existe y traduce los errores a respuestas HTTP.
// Por ejemplo, una validación fallida devuelve 422 y un dato duplicado, 409.
function noEncontrado(req, res) {
  res.status(404).json({
    ok: false,
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
  });
}

function manejarErrores(err, req, res, next) {
  if (err.name === 'ValidationError') {
    const detalles = Object.values(err.errors).map(error => error.message);
    return res.status(422).json({ ok: false, error: 'Datos inválidos', detalles });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      ok: false,
      error: `Valor inválido para ${err.path}`
    });
  }

  if (err.code === 11000) {
    const campos = Object.keys(err.keyValue).join(', ');
    return res.status(409).json({
      ok: false,
      error: `Ya existe un registro con ese ${campos}`
    });
  }
  if (err.name === 'MulterError') {
  return res.status(400).json({ ok: false, error: err.message });
  }

  const status = err.status || 500;
  if (status === 500) {
    console.error(err);
  }

  res.status(status).json({
    ok: false,
    error: status === 500 ? 'Error interno del servidor' : err.message
  });
}

module.exports = { noEncontrado, manejarErrores };
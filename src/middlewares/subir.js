const multer = require('multer');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const extensiones = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp']
]);

const almacen = multer.diskStorage({
  destination: path.join(__dirname, '..', '..', 'uploads'),
  filename: (req, archivo, callback) => {
    const extension = extensiones.get(archivo.mimetype);
    callback(null, `producto-${randomUUID()}${extension}`);
  }
});

// Aceptar solo los tipos de imagen previstos en la guía.
function soloImagenes(req, archivo, callback) {
  if (extensiones.has(archivo.mimetype)) {
    return callback(null, true);
  }

  const error = new Error('Solo se permiten imágenes JPG, PNG o WEBP');
  error.status = 400;
  callback(error);
}

module.exports = multer({
  storage: almacen,
  fileFilter: soloImagenes,
  limits: { fileSize: 2 * 1024 * 1024 }
});
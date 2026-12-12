const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

// Firmar un token con el identificador, el nombre y el rol del usuario.
function firmarToken(usuario) {
  return jwt.sign(
    { id: usuario._id, nombre: usuario.nombre, rol: usuario.rol },
    process.env.JWT_SECRETO,
    { expiresIn: process.env.JWT_EXPIRA || '8h' }
  );
}

// Si aún no hay usuarios, el registro recibe el rol admin.
exports.registro = async (req, res, next) => {
  try {
    const { nombre, email, password } = req.body ?? {};
    const rol = (await Usuario.countDocuments()) === 0 ? 'admin' : 'vendedor';
    const usuario = await Usuario.create({ nombre, email, password, rol });

    res.status(201).json({
      ok: true,
      datos: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      }
    });
  } catch (error) {
    next(error);
  }
};

// Verificar la contraseña antes de emitir el token.
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    const correo = String(email ?? '').trim().toLowerCase();
    const usuario = await Usuario.findOne({ email: correo }).select('+password');

    if (!usuario || !(await usuario.compararPassword(String(password ?? '')))) {
      return res.status(401).json({
        ok: false,
        error: 'Correo o contraseña incorrectos'
      });
    }

    res.json({
      ok: true,
      token: firmarToken(usuario),
      usuario: { nombre: usuario.nombre, rol: usuario.rol }
    });
  } catch (error) {
    next(error);
  }
};
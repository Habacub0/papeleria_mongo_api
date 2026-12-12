const jwt = require('jsonwebtoken');

// Verificar el token enviado en la cabecera Authorization.
function proteger(req, res, next) {
  const cabecera = req.headers.authorization || '';
  const [tipo, token] = cabecera.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ ok: false, error: 'Debes iniciar sesión' });
  }

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRETO);
  } catch {
    return res.status(401).json({ ok: false, error: 'Token inválido o vencido' });
  }

  next();
}

// Comprobar si el rol del usuario tiene permiso para la acción.
function soloRol(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.usuario.rol)) {
      return res.status(403).json({
        ok: false,
        error: 'No tienes permiso para esta acción'
      });
    }

    next();
  };
}

module.exports = { proteger, soloRol };
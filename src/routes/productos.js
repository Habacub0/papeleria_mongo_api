// Conecta las peticiones de productos con su controlador.
// Las rutas con :id trabajan con un producto específico.
const router = require('express').Router();
const productos = require('../controllers/productoController');
const { proteger, soloRol } = require('../middlewares/auth');

router.get('/', productos.listar);
router.get('/:id', productos.obtener);
router.post('/', proteger, productos.crear);
router.put('/:id', proteger, productos.actualizar);
router.delete('/:id', proteger, soloRol('admin'), productos.eliminar);
module.exports = router;
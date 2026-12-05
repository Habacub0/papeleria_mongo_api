// Conecta las peticiones de productos con su controlador.
// Las rutas con :id trabajan con un producto específico.
const router = require('express').Router();
const productos = require('../controllers/productoController');

router.get('/', productos.listar);
router.get('/:id', productos.obtener);
router.post('/', productos.crear);
router.put('/:id', productos.actualizar);
router.delete('/:id', productos.eliminar);

module.exports = router;
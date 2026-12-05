// Conecta las peticiones de categorías con las funciones de su controlador.
const router = require('express').Router();
const categorias = require('../controllers/categoriaController');

router.get('/', categorias.listar);
router.get('/:id', categorias.obtener);
router.post('/', categorias.crear);
router.put('/:id', categorias.actualizar);
router.delete('/:id', categorias.eliminar);

module.exports = router;
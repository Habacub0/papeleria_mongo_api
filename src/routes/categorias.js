// Conecta las peticiones de categorías con las funciones de su controlador.
const router = require('express').Router();
const categorias = require('../controllers/categoriaController');
const { proteger, soloRol } = require('../middlewares/auth');

router.get('/', categorias.listar);
router.get('/:id', categorias.obtener);
router.post('/', proteger, categorias.crear);
router.put('/:id', proteger, categorias.actualizar);
router.delete('/:id', proteger, soloRol('admin'), categorias.eliminar);

module.exports = router;
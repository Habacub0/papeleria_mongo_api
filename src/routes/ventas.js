const router = require('express').Router();
const ventas = require('../controllers/ventaController');
const { proteger } = require('../middlewares/auth');

router.get('/', proteger, ventas.listar);
router.post('/', proteger, ventas.crear);

module.exports = router;
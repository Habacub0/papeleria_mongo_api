const router = require('express').Router();
const clientes = require('../controllers/clienteController');
const { proteger } = require('../middlewares/auth');

router.get('/', proteger, clientes.listar);
router.post('/', proteger, clientes.crear);

module.exports = router;
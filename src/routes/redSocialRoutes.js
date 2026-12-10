const { Router } = require('express');
const controlador = require('../controllers/redSocialController');

const router = Router();

router.get('/', controlador.listar);
router.post('/', controlador.crear);
router.put('/:id', controlador.actualizar);
router.delete('/:id', controlador.eliminar);

module.exports = router;
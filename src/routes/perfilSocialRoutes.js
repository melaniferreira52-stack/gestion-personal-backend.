const { Router } = require('express');
const controlador = require('../controllers/perfilSocialController');

const router = Router();

router.get('/', controlador.listar);
router.get('/usuario/:usuarioId', controlador.listarPorUsuario);
router.post('/', controlador.crear);
router.put('/:redSocialId/:usuarioId', controlador.actualizar);
router.delete('/:redSocialId/:usuarioId', controlador.eliminar);

module.exports = router;
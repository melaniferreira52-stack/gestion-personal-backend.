const { Router } = require('express');
const controlador = require('../controllers/telefonoController');

const router = Router();

router.get('/', controlador.listar);
router.get('/usuario/:usuarioId', controlador.listarPorUsuario);
router.post('/', controlador.crear);
router.put('/:id', controlador.actualizar);
router.delete('/:id', controlador.eliminar);

module.exports = router;
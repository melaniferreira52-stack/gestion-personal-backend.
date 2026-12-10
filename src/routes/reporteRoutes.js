const { Router } = require('express');
const verificarToken = require('../middleware/auth');
const controlador = require('../controllers/reporteController');

const router = Router();

router.get('/personas', verificarToken, controlador.personas);

module.exports = router;
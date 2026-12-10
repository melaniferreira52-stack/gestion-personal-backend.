const Publicador = require('../utils/Publicador');
const { enviarVerificacion, enviarRecuperacion } = require('../services/correoService');

const eventos = new Publicador();

eventos.suscribir('verificacion.solicitada', enviarVerificacion);
eventos.suscribir('recuperacion.solicitada', enviarRecuperacion);

module.exports = eventos;
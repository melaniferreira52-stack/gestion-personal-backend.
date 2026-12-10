const TelefonoService = require('../services/telefonoService');

const servicio = new TelefonoService();

async function listar(req, res, next) {
  try {
    res.json(await servicio.listar());
  } catch (error) {
    next(error);
  }
}

async function listarPorUsuario(req, res, next) {
  try {
    res.json(await servicio.listarPorUsuario(req.params.usuarioId));
  } catch (error) {
    next(error);
  }
}

async function crear(req, res, next) {
  try {
    res.status(201).json(await servicio.crear(req.body));
  } catch (error) {
    next(error);
  }
}

async function actualizar(req, res, next) {
  try {
    res.json(await servicio.actualizar(req.params.id, req.body));
  } catch (error) {
    next(error);
  }
}

async function eliminar(req, res, next) {
  try {
    await servicio.eliminar(req.params.id);
    res.json({ mensaje: 'Teléfono eliminado' });
  } catch (error) {
    next(error);
  }
}

module.exports = { listar, listarPorUsuario, crear, actualizar, eliminar };
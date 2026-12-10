const UsuarioService = require('../services/usuarioService');

const servicio = new UsuarioService();

async function listar(req, res, next) {
  try {
    res.json(await servicio.listar());
  } catch (error) {
    next(error);
  }
}

async function obtener(req, res, next) {
  try {
    res.json(await servicio.obtener(req.params.id));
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
    res.json({ mensaje: 'Persona eliminada' });
  } catch (error) {
    next(error);
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
const PerfilSocialService = require('../services/perfilSocialService');

const servicio = new PerfilSocialService();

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
    const { redSocialId, usuarioId } = req.params;
    res.json(await servicio.actualizar(redSocialId, usuarioId, req.body));
  } catch (error) {
    next(error);
  }
}

async function eliminar(req, res, next) {
  try {
    const { redSocialId, usuarioId } = req.params;
    await servicio.eliminar(redSocialId, usuarioId);
    res.json({ mensaje: 'Perfil social eliminado' });
  } catch (error) {
    next(error);
  }
}

module.exports = { listar, listarPorUsuario, crear, actualizar, eliminar };
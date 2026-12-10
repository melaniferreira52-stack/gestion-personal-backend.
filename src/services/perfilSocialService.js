const AppError = require('../utils/AppError');
const { validarId } = require('../utils/validaciones');
const PerfilSocial = require('../models/PerfilSocial');
const PerfilSocialRepository = require('../repositories/PerfilSocialRepository');
const UsuarioRepository = require('../repositories/UsuarioRepository');

class PerfilSocialService {
  #repositorio = new PerfilSocialRepository();
  #usuarios = new UsuarioRepository();

  async listar() {
    const perfiles = await this.#repositorio.listar();
    return perfiles.map((p) => p.toJSON());
  }

  async listarPorUsuario(usuarioIdCrudo) {
    const usuarioId = validarId(usuarioIdCrudo, 'usuarioId');
    const persona = await this.#usuarios.obtenerPorId(usuarioId);
    if (!persona) throw new AppError(404, 'Persona no encontrada');
    const perfiles = await this.#repositorio.listarPorUsuario(usuarioId);
    return perfiles.map((p) => p.toJSON());
  }

  async crear(datos) {
    const perfil = new PerfilSocial(datos);
    await this.#repositorio.crear(perfil);
    return perfil.toJSON();
  }

  async actualizar(redSocialId, usuarioId, datos) {
    const perfil = new PerfilSocial({
      red_social_id: redSocialId,
      usuario_id: usuarioId,
      url_perfil: datos.url_perfil,
    });
    const actualizado = await this.#repositorio.actualizar(perfil);
    if (!actualizado) throw new AppError(404, 'Perfil social no encontrado');
    return perfil.toJSON();
  }

  async eliminar(redSocialIdCrudo, usuarioIdCrudo) {
    const redSocialId = validarId(redSocialIdCrudo, 'redSocialId');
    const usuarioId = validarId(usuarioIdCrudo, 'usuarioId');
    const eliminado = await this.#repositorio.eliminar(redSocialId, usuarioId);
    if (!eliminado) throw new AppError(404, 'Perfil social no encontrado');
  }
}

module.exports = PerfilSocialService;
const AppError = require('../utils/AppError');
const { validarId } = require('../utils/validaciones');
const RedSocial = require('../models/RedSocial');
const RedSocialRepository = require('../repositories/RedSocialRepository');

class RedSocialService {
  #repositorio = new RedSocialRepository();

  async listar() {
    const redes = await this.#repositorio.listar();
    return redes.map((r) => r.toJSON());
  }

  async crear(datos) {
    const red = new RedSocial(datos);
    red.id = await this.#repositorio.crear(red);
    return red.toJSON();
  }

  async actualizar(idCrudo, datos) {
    const id = validarId(idCrudo);
    const red = new RedSocial(datos);
    const actualizado = await this.#repositorio.actualizar(id, red);
    if (!actualizado) throw new AppError(404, 'Red social no encontrada');
    red.id = id;
    return red.toJSON();
  }

  async eliminar(idCrudo) {
    const id = validarId(idCrudo);
    const eliminado = await this.#repositorio.eliminar(id);
    if (!eliminado) throw new AppError(404, 'Red social no encontrada');
  }
}

module.exports = RedSocialService;
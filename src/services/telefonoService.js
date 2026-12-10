const AppError = require('../utils/AppError');
const { validarId } = require('../utils/validaciones');
const Telefono = require('../models/Telefono');
const TelefonoRepository = require('../repositories/TelefonoRepository');
const UsuarioRepository = require('../repositories/UsuarioRepository');

class TelefonoService {
  #repositorio = new TelefonoRepository();
  #usuarios = new UsuarioRepository();

  async listar() {
    const telefonos = await this.#repositorio.listar();
    return telefonos.map((t) => t.toJSON());
  }

  async listarPorUsuario(usuarioIdCrudo) {
    const usuarioId = validarId(usuarioIdCrudo, 'usuarioId');
    const persona = await this.#usuarios.obtenerPorId(usuarioId);
    if (!persona) throw new AppError(404, 'Persona no encontrada');
    const telefonos = await this.#repositorio.listarPorUsuario(usuarioId);
    return telefonos.map((t) => t.toJSON());
  }

  async crear(datos) {
    const telefono = new Telefono(datos);
    telefono.id = await this.#repositorio.crear(telefono);
    return telefono.toJSON();
  }

  async actualizar(idCrudo, datos) {
    const id = validarId(idCrudo);
    const telefono = new Telefono(datos);
    const actualizado = await this.#repositorio.actualizar(id, telefono);
    if (!actualizado) throw new AppError(404, 'Teléfono no encontrado');
    telefono.id = id;
    return telefono.toJSON();
  }

  async eliminar(idCrudo) {
    const id = validarId(idCrudo);
    const eliminado = await this.#repositorio.eliminar(id);
    if (!eliminado) throw new AppError(404, 'Teléfono no encontrado');
  }
}

module.exports = TelefonoService;
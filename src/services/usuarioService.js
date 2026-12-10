const AppError = require('../utils/AppError');
const { validarId } = require('../utils/validaciones');
const Usuario = require('../models/Usuario');
const UsuarioRepository = require('../repositories/UsuarioRepository');

class UsuarioService {
  #repositorio = new UsuarioRepository();

  async listar() {
    const usuarios = await this.#repositorio.listarActivos();
    return usuarios.map((u) => u.toJSON());
  }

  async obtener(idCrudo) {
    const id = validarId(idCrudo);
    const usuario = await this.#repositorio.obtenerPorId(id);
    if (!usuario) throw new AppError(404, 'Persona no encontrada');

    const telefonos = await this.#repositorio.telefonosDe(id);
    const perfiles = await this.#repositorio.perfilesDe(id);
    return { ...usuario.toJSON(), telefonos, perfiles_sociales: perfiles };
  }

  async crear(datos) {
    const usuario = new Usuario(datos);
    usuario.id = await this.#repositorio.crear(usuario);
    return usuario.toJSON();
  }

  async actualizar(idCrudo, datos) {
    const id = validarId(idCrudo);
    const usuario = new Usuario(datos);
    const actualizado = await this.#repositorio.actualizar(id, usuario);
    if (!actualizado) throw new AppError(404, 'Persona no encontrada');
    usuario.id = id;
    return usuario.toJSON();
  }

  async eliminar(idCrudo) {
    const id = validarId(idCrudo);
    const eliminado = await this.#repositorio.eliminarLogico(id);
    if (!eliminado) throw new AppError(404, 'Persona no encontrada');
  }
}

module.exports = UsuarioService;
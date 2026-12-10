const Database = require('../config/db');
const Usuario = require('../models/Usuario');

class UsuarioRepository {
  #sql = Database.getInstance().sql;

  static #aModelo(fila) {
    const usuario = new Usuario({
      primer_nombre: fila.primer_nombre,
      segundo_nombre: fila.segundo_nombre,
      primer_apellido: fila.primer_apellido,
      segundo_apellido: fila.segundo_apellido,
      fecha_nacimiento: fila.fecha_nacimiento.toISOString().slice(0, 10),
      ciudad_domicilio: fila.ciudad_domicilio,
    });
    usuario.id = fila.id;
    usuario.estado = fila.estado;
    return usuario;
  }

  async listarActivos() {
    const filas = await this.#sql`
      SELECT * FROM personal_management.usuario
      WHERE estado = 1
      ORDER BY id`;
    return filas.map(UsuarioRepository.#aModelo);
  }

  async obtenerPorId(id) {
    const filas = await this.#sql`
      SELECT * FROM personal_management.usuario
      WHERE id = ${id} AND estado = 1`;
    return filas.length > 0 ? UsuarioRepository.#aModelo(filas[0]) : null;
  }

  async telefonosDe(id) {
    return this.#sql`
      SELECT id, numero_telefono, tipo_telefono, activo
      FROM personal_management.telefono
      WHERE usuario_id = ${id}
      ORDER BY id`;
  }

  async perfilesDe(id) {
    return this.#sql`
      SELECT ps.red_social_id, rs.nombre AS red_social, ps.url_perfil
      FROM personal_management.perfil_social ps
      JOIN personal_management.red_social rs ON rs.id = ps.red_social_id
      WHERE ps.usuario_id = ${id}
      ORDER BY ps.red_social_id`;
  }

  async crear(u) {
    const filas = await this.#sql`
      INSERT INTO personal_management.usuario
        (primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
         fecha_nacimiento, edad, ciudad_domicilio, estado)
      VALUES
        (${u.primerNombre}, ${u.segundoNombre}, ${u.primerApellido}, ${u.segundoApellido},
         ${u.fechaNacimiento}, ${u.edad}, ${u.ciudadDomicilio}, 1)
      RETURNING id`;
    return filas[0].id;
  }

  async actualizar(id, u) {
    const filas = await this.#sql`
      UPDATE personal_management.usuario SET
        primer_nombre = ${u.primerNombre},
        segundo_nombre = ${u.segundoNombre},
        primer_apellido = ${u.primerApellido},
        segundo_apellido = ${u.segundoApellido},
        fecha_nacimiento = ${u.fechaNacimiento},
        edad = ${u.edad},
        ciudad_domicilio = ${u.ciudadDomicilio}
      WHERE id = ${id} AND estado = 1
      RETURNING id`;
    return filas.length > 0;
  }

  async eliminarLogico(id) {
    const filas = await this.#sql`
      UPDATE personal_management.usuario SET estado = 0
      WHERE id = ${id} AND estado = 1
      RETURNING id`;
    return filas.length > 0;
  }
}

module.exports = UsuarioRepository;
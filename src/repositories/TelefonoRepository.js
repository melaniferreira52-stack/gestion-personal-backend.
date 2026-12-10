const Database = require('../config/db');
const Telefono = require('../models/Telefono');

class TelefonoRepository {
  #sql = Database.getInstance().sql;

  static #aModelo(fila) {
    const telefono = new Telefono({
      numero_telefono: fila.numero_telefono,
      tipo_telefono: fila.tipo_telefono,
      usuario_id: fila.usuario_id,
      activo: fila.activo,
    });
    telefono.id = fila.id;
    return telefono;
  }

  async listar() {
    const filas = await this.#sql`
      SELECT * FROM personal_management.telefono ORDER BY id`;
    return filas.map(TelefonoRepository.#aModelo);
  }

  async listarPorUsuario(usuarioId) {
    const filas = await this.#sql`
      SELECT * FROM personal_management.telefono
      WHERE usuario_id = ${usuarioId} ORDER BY id`;
    return filas.map(TelefonoRepository.#aModelo);
  }

  async crear(t) {
    const filas = await this.#sql`
      INSERT INTO personal_management.telefono
        (numero_telefono, tipo_telefono, usuario_id, activo)
      VALUES (${t.numeroTelefono}, ${t.tipoTelefono}, ${t.usuarioId}, ${t.activo})
      RETURNING id`;
    return filas[0].id;
  }

  async actualizar(id, t) {
    const filas = await this.#sql`
      UPDATE personal_management.telefono SET
        numero_telefono = ${t.numeroTelefono},
        tipo_telefono = ${t.tipoTelefono},
        usuario_id = ${t.usuarioId},
        activo = ${t.activo}
      WHERE id = ${id}
      RETURNING id`;
    return filas.length > 0;
  }

  async eliminar(id) {
    const filas = await this.#sql`
      DELETE FROM personal_management.telefono WHERE id = ${id} RETURNING id`;
    return filas.length > 0;
  }
}

module.exports = TelefonoRepository;
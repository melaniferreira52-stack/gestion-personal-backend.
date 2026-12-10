const Database = require('../config/db');
const AppError = require('../utils/AppError');
const RedSocial = require('../models/RedSocial');

class RedSocialRepository {
  #sql = Database.getInstance().sql;

  static #aModelo(fila) {
    const red = new RedSocial({ nombre: fila.nombre, url: fila.url });
    red.id = fila.id;
    return red;
  }

  async listar() {
    const filas = await this.#sql`
      SELECT * FROM personal_management.red_social ORDER BY id`;
    return filas.map(RedSocialRepository.#aModelo);
  }

  async crear(r) {
    const filas = await this.#sql`
      INSERT INTO personal_management.red_social (nombre, url)
      VALUES (${r.nombre}, ${r.url})
      RETURNING id`;
    return filas[0].id;
  }

  async actualizar(id, r) {
    const filas = await this.#sql`
      UPDATE personal_management.red_social
      SET nombre = ${r.nombre}, url = ${r.url}
      WHERE id = ${id}
      RETURNING id`;
    return filas.length > 0;
  }

  async eliminar(id) {
    try {
      const filas = await this.#sql`
        DELETE FROM personal_management.red_social
        WHERE id = ${id}
        RETURNING id`;
      return filas.length > 0;
    } catch (error) {
      if (error.code === '23503') {
        throw new AppError(409, 'No se puede eliminar: la red social tiene perfiles asociados');
      }
      throw error;
    }
  }
}

module.exports = RedSocialRepository;
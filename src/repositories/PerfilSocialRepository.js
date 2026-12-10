const Database = require('../config/db');
const PerfilSocial = require('../models/PerfilSocial');

class PerfilSocialRepository {
  #sql = Database.getInstance().sql;

  static #aModelo(fila) {
    return new PerfilSocial({
      red_social_id: fila.red_social_id,
      usuario_id: fila.usuario_id,
      url_perfil: fila.url_perfil,
    });
  }

  async listar() {
    const filas = await this.#sql`
      SELECT * FROM personal_management.perfil_social
      ORDER BY usuario_id, red_social_id`;
    return filas.map(PerfilSocialRepository.#aModelo);
  }

  async listarPorUsuario(usuarioId) {
    const filas = await this.#sql`
      SELECT * FROM personal_management.perfil_social
      WHERE usuario_id = ${usuarioId}
      ORDER BY red_social_id`;
    return filas.map(PerfilSocialRepository.#aModelo);
  }

  async crear(p) {
    await this.#sql`
      INSERT INTO personal_management.perfil_social
        (red_social_id, usuario_id, url_perfil)
      VALUES (${p.redSocialId}, ${p.usuarioId}, ${p.urlPerfil})`;
  }

  async actualizar(p) {
    const filas = await this.#sql`
      UPDATE personal_management.perfil_social
      SET url_perfil = ${p.urlPerfil}
      WHERE red_social_id = ${p.redSocialId} AND usuario_id = ${p.usuarioId}
      RETURNING red_social_id`;
    return filas.length > 0;
  }

  async eliminar(redSocialId, usuarioId) {
    const filas = await this.#sql`
      DELETE FROM personal_management.perfil_social
      WHERE red_social_id = ${redSocialId} AND usuario_id = ${usuarioId}
      RETURNING red_social_id`;
    return filas.length > 0;
  }
}

module.exports = PerfilSocialRepository;
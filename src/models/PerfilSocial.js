const { validarId, urlHttp, acumularErrores } = require('../utils/validaciones');

class PerfilSocial {
  #redSocialId;
  #usuarioId;
  #urlPerfil;

  constructor(datos = {}) {
    acumularErrores([
      () => { this.redSocialId = datos.red_social_id; },
      () => { this.usuarioId = datos.usuario_id; },
      () => { this.urlPerfil = datos.url_perfil; },
    ]);
  }

  get redSocialId() { return this.#redSocialId; }
  set redSocialId(valor) { this.#redSocialId = validarId(valor, 'red_social_id'); }

  get usuarioId() { return this.#usuarioId; }
  set usuarioId(valor) { this.#usuarioId = validarId(valor, 'usuario_id'); }

  get urlPerfil() { return this.#urlPerfil; }
  set urlPerfil(valor) { this.#urlPerfil = urlHttp(valor, 'url_perfil', 255); }

  toJSON() {
    return {
      red_social_id: this.#redSocialId,
      usuario_id: this.#usuarioId,
      url_perfil: this.#urlPerfil,
    };
  }
}

module.exports = PerfilSocial;
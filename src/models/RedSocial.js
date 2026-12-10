const { validarId, textoObligatorio, urlHttp, acumularErrores } = require('../utils/validaciones');

class RedSocial {
  #id = null;
  #nombre;
  #url;

  constructor(datos = {}) {
    acumularErrores([
      () => { this.nombre = datos.nombre; },
      () => { this.url = datos.url; },
    ]);
  }

  get id() { return this.#id; }
  set id(valor) { this.#id = validarId(valor); }

  get nombre() { return this.#nombre; }
  set nombre(valor) { this.#nombre = textoObligatorio(valor, 'nombre', 60); }

  get url() { return this.#url; }
  set url(valor) { this.#url = urlHttp(valor, 'url', 255); }

  toJSON() {
    return { id: this.#id, nombre: this.#nombre, url: this.#url };
  }
}

module.exports = RedSocial;
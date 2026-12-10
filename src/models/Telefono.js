const AppError = require('../utils/AppError');
const { validarId, acumularErrores } = require('../utils/validaciones');

const TIPOS = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

class Telefono {
  #id = null;
  #numeroTelefono;
  #tipoTelefono;
  #usuarioId;
  #activo = 1;

  constructor(datos = {}) {
    acumularErrores([
      () => { this.numeroTelefono = datos.numero_telefono; },
      () => { this.tipoTelefono = datos.tipo_telefono; },
      () => { this.usuarioId = datos.usuario_id; },
      () => { this.activo = datos.activo; },
    ]);
  }

  get id() { return this.#id; }
  set id(valor) { this.#id = validarId(valor); }

  get numeroTelefono() { return this.#numeroTelefono; }
  set numeroTelefono(valor) {
    const texto = String(valor ?? '').trim();
    if (!/^\+?\d{7,15}$/.test(texto)) {
      throw new AppError(400, 'Datos inválidos', [
        { campo: 'numero_telefono', mensaje: 'Debe tener entre 7 y 15 dígitos (admite + inicial)' },
      ]);
    }
    this.#numeroTelefono = texto;
  }

  get tipoTelefono() { return this.#tipoTelefono; }
  set tipoTelefono(valor) {
    if (!TIPOS.includes(valor)) {
      throw new AppError(400, 'Datos inválidos', [
        { campo: 'tipo_telefono', mensaje: `Debe ser uno de: ${TIPOS.join(', ')}` },
      ]);
    }
    this.#tipoTelefono = valor;
  }

  get usuarioId() { return this.#usuarioId; }
  set usuarioId(valor) { this.#usuarioId = validarId(valor, 'usuario_id'); }

  get activo() { return this.#activo; }
  set activo(valor) {
    if (valor === undefined || valor === null) {
      this.#activo = 1;
      return;
    }
    if (valor !== 0 && valor !== 1) {
      throw new AppError(400, 'Datos inválidos', [
        { campo: 'activo', mensaje: 'Debe ser 0 o 1' },
      ]);
    }
    this.#activo = valor;
  }

  toJSON() {
    return {
      id: this.#id,
      numero_telefono: this.#numeroTelefono,
      tipo_telefono: this.#tipoTelefono,
      usuario_id: this.#usuarioId,
      activo: this.#activo,
    };
  }
}

module.exports = Telefono;
const AppError = require('../utils/AppError');
const { validarId, textoObligatorio, textoOpcional } = require('../utils/validaciones');

class Usuario {
  #id = null;
  #primerNombre;
  #segundoNombre = null;
  #primerApellido;
  #segundoApellido = null;
  #fechaNacimiento;
  #ciudadDomicilio;
  #estado = 1;

  constructor(datos = {}) {
    const errores = [];
    const intentar = (accion) => {
      try {
        accion();
      } catch (error) {
        if (error instanceof AppError) errores.push(...error.detalles);
        else throw error;
      }
    };

    intentar(() => { this.primerNombre = datos.primer_nombre; });
    intentar(() => { this.segundoNombre = datos.segundo_nombre; });
    intentar(() => { this.primerApellido = datos.primer_apellido; });
    intentar(() => { this.segundoApellido = datos.segundo_apellido; });
    intentar(() => { this.fechaNacimiento = datos.fecha_nacimiento; });
    intentar(() => { this.ciudadDomicilio = datos.ciudad_domicilio; });

    if (errores.length > 0) {
      throw new AppError(400, 'Datos inválidos', errores);
    }
  }

  get id() { return this.#id; }
  set id(valor) { this.#id = validarId(valor); }

  get primerNombre() { return this.#primerNombre; }
  set primerNombre(valor) {
    this.#primerNombre = textoObligatorio(valor, 'primer_nombre', 60);
  }

  get segundoNombre() { return this.#segundoNombre; }
  set segundoNombre(valor) {
    this.#segundoNombre = textoOpcional(valor, 'segundo_nombre', 60);
  }

  get primerApellido() { return this.#primerApellido; }
  set primerApellido(valor) {
    this.#primerApellido = textoObligatorio(valor, 'primer_apellido', 60);
  }

  get segundoApellido() { return this.#segundoApellido; }
  set segundoApellido(valor) {
    this.#segundoApellido = textoOpcional(valor, 'segundo_apellido', 60);
  }

  get fechaNacimiento() { return this.#fechaNacimiento; }
  set fechaNacimiento(valor) {
    const error = (mensaje) =>
      new AppError(400, 'Datos inválidos', [{ campo: 'fecha_nacimiento', mensaje }]);

    if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
      throw error('Debe tener el formato AAAA-MM-DD');
    }
    const fecha = new Date(`${valor}T00:00:00Z`);
    if (Number.isNaN(fecha.getTime()) || fecha.toISOString().slice(0, 10) !== valor) {
      throw error('No es una fecha real');
    }
    if (fecha.getTime() > Date.now()) {
      throw error('No puede ser una fecha futura');
    }
    this.#fechaNacimiento = valor;
  }

  get ciudadDomicilio() { return this.#ciudadDomicilio; }
  set ciudadDomicilio(valor) {
    this.#ciudadDomicilio = textoObligatorio(valor, 'ciudad_domicilio', 80);
  }

  get estado() { return this.#estado; }
  set estado(valor) {
    if (valor !== 0 && valor !== 1) {
      throw new AppError(400, 'Datos inválidos', [
        { campo: 'estado', mensaje: 'Debe ser 0 o 1' },
      ]);
    }
    this.#estado = valor;
  }

  // La edad se calcula siempre en el servidor
  get edad() {
    const hoy = new Date();
    const nac = new Date(`${this.#fechaNacimiento}T00:00:00Z`);
    let edad = hoy.getUTCFullYear() - nac.getUTCFullYear();
    const mes = hoy.getUTCMonth() - nac.getUTCMonth();
    if (mes < 0 || (mes === 0 && hoy.getUTCDate() < nac.getUTCDate())) {
      edad -= 1;
    }
    return edad;
  }

  toJSON() {
    return {
      id: this.#id,
      primer_nombre: this.#primerNombre,
      segundo_nombre: this.#segundoNombre,
      primer_apellido: this.#primerApellido,
      segundo_apellido: this.#segundoApellido,
      fecha_nacimiento: this.#fechaNacimiento,
      edad: this.edad,
      ciudad_domicilio: this.#ciudadDomicilio,
      estado: this.#estado,
    };
  }
}

module.exports = Usuario;
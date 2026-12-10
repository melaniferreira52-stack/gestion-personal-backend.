const AppError = require('../utils/AppError');
const { validarCorreo, acumularErrores } = require('../utils/validaciones');
const { generarCodigo, hashCodigo, codigosIguales, verificarPassword, hashPassword } = require('../utils/seguridad');
const Cuenta = require('../models/Cuenta');
const CuentaRepository = require('../repositories/CuentaRepository');
const eventos = require('../config/eventos');
const { crearToken } = require('./tokenService');

const MAX_INTENTOS = 5;
const MENSAJE_CODIGO = 'Código inválido, usado o vencido';

class AuthService {
  #repositorio = new CuentaRepository();

  async #solicitarVerificacion(cuenta) {
    const codigo = generarCodigo();
    await this.#repositorio.guardarCodigo(cuenta.id, hashCodigo(codigo));
    const resultados = await eventos.emitir('verificacion.solicitada', {
      correo: cuenta.correo,
      nombre: cuenta.nombre,
      codigo,
    });
    return resultados.every((r) => r.status === 'fulfilled');
  }

  async registrar(datos = {}) {
    const cuenta = new Cuenta(datos);
    const existente = await this.#repositorio.buscarPorCorreo(cuenta.correo);
    if (existente) throw new AppError(409, 'El correo ya está registrado');

    cuenta.id = await this.#repositorio.crear(cuenta);
    const enviado = await this.#solicitarVerificacion(cuenta);

    return {
      mensaje: enviado
        ? 'Cuenta creada. Revisa tu correo para verificarla.'
        : 'Cuenta creada, pero no se pudo enviar el correo. Solicita el reenvío.',
      correo_enviado: enviado,
    };
  }

  async verificar(datos = {}) {
    let correo;
    let codigo;
    acumularErrores([
      () => { correo = validarCorreo(datos.correo); },
      () => {
        codigo = String(datos.codigo ?? '').trim();
        if (!/^\d{6}$/.test(codigo)) {
          throw new AppError(400, 'Datos inválidos', [
            { campo: 'codigo', mensaje: 'Debe tener 6 dígitos' },
          ]);
        }
      },
    ]);

    const cuenta = await this.#repositorio.buscarPorCorreo(correo);
    if (!cuenta) throw new AppError(400, MENSAJE_CODIGO);

    const vigente = await this.#repositorio.obtenerCodigoVigente(cuenta.id);
    if (!vigente || vigente.intentos >= MAX_INTENTOS) {
      throw new AppError(400, MENSAJE_CODIGO);
    }

    if (!codigosIguales(hashCodigo(codigo), vigente.codigo_hash)) {
      await this.#repositorio.registrarIntentoFallido(vigente.id);
      throw new AppError(400, MENSAJE_CODIGO);
    }

    await this.#repositorio.confirmarVerificacion(cuenta.id, vigente.id);
    return { mensaje: 'Cuenta verificada. Ya puedes iniciar sesión.' };
  }

  async reenviar(datos = {}) {
    const correo = validarCorreo(datos.correo);
    const cuenta = await this.#repositorio.buscarPorCorreo(correo);
    if (cuenta && !cuenta.verificada) {
      await this.#solicitarVerificacion(cuenta);
    }
    return { mensaje: 'Si la cuenta existe y no está verificada, se envió un nuevo código.' };
  }

  async login(datos = {}) {
    let correo;
    acumularErrores([
      () => { correo = validarCorreo(datos.correo); },
      () => {
        if (typeof datos.password !== 'string' || datos.password === '') {
          throw new AppError(400, 'Datos inválidos', [
            { campo: 'password', mensaje: 'Es obligatoria' },
          ]);
        }
      },
    ]);

    const cuenta = await this.#repositorio.buscarPorCorreo(correo);
    if (!cuenta || !verificarPassword(datos.password, cuenta.passwordHash)) {
      throw new AppError(401, 'Credenciales incorrectas');
    }
    if (!cuenta.verificada) {
      throw new AppError(403, 'La cuenta no está verificada');
    }
    return { token: crearToken(cuenta), tipo: 'Bearer' };
  }

  async perfil(id) {
    const cuenta = await this.#repositorio.buscarPorId(id);
    if (!cuenta) throw new AppError(404, 'Cuenta no encontrada');
    return cuenta.toJSON();
  }

  // Paso 1 de la recuperación: envía un código de 6 dígitos al correo
  async solicitarRecuperacion(datos = {}) {
    const correo = validarCorreo(datos.correo);
    const cuenta = await this.#repositorio.buscarPorCorreo(correo);
    if (cuenta) {
      const codigo = generarCodigo();
      await this.#repositorio.guardarCodigoRecuperacion(cuenta.id, hashCodigo(codigo));
      await eventos.emitir('recuperacion.solicitada', {
        correo: cuenta.correo,
        nombre: cuenta.nombre,
        codigo,
      });
    }
    // Respuesta igual exista o no la cuenta: no revela qué correos están registrados
    return { mensaje: 'Si la cuenta existe, se envió un código de recuperación al correo.' };
  }

  // Paso 2: valida el código y restablece la contraseña
  async restablecerPassword(datos = {}) {
    let correo;
    let codigo;
    let nuevaPassword;
    acumularErrores([
      () => { correo = validarCorreo(datos.correo); },
      () => {
        codigo = String(datos.codigo ?? '').trim();
        if (!/^\d{6}$/.test(codigo)) {
          throw new AppError(400, 'Datos inválidos', [
            { campo: 'codigo', mensaje: 'Debe tener 6 dígitos' },
          ]);
        }
      },
      () => { nuevaPassword = validarPassword(datos.nueva_password); },
    ]);

    const cuenta = await this.#repositorio.buscarPorCorreo(correo);
    if (!cuenta) throw new AppError(400, MENSAJE_CODIGO);

    const vigente = await this.#repositorio.obtenerCodigoVigente(cuenta.id);
    if (!vigente || vigente.intentos >= MAX_INTENTOS) {
      throw new AppError(400, MENSAJE_CODIGO);
    }

    if (!codigosIguales(hashCodigo(codigo), vigente.codigo_hash)) {
      await this.#repositorio.registrarIntentoFallido(vigente.id);
      throw new AppError(400, MENSAJE_CODIGO);
    }

    await this.#repositorio.actualizarPasswordHash(cuenta.id, hashPassword(nuevaPassword));
    await this.#repositorio.marcarCodigoUsado(vigente.id);
    return { mensaje: 'Contraseña restablecida. Ya puedes iniciar sesión.' };
  }
}

module.exports = AuthService;
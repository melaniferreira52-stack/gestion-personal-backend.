const AppError = require('../utils/AppError');

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class ConReintentos {
  #cliente;
  #intentos;
  #esperaMs;

  constructor(cliente, intentos = 3, esperaMs = 3000) {
    this.#cliente = cliente;
    this.#intentos = intentos;
    this.#esperaMs = esperaMs;
  }

  async obtener(ruta, token) {
    for (let intento = 1; intento <= this.#intentos; intento += 1) {
      const inicio = Date.now();
      try {
        const resultado = await this.#cliente.obtener(ruta, token);
        console.log(`[gestion] ${ruta} respondió en ${Date.now() - inicio} ms`);
        return resultado;
      } catch (error) {
        const reintentable =
          error instanceof AppError && (error.status === 502 || error.status === 503);
        if (!reintentable || intento === this.#intentos) throw error;
        console.warn(`[gestion] ${ruta} falló (intento ${intento}), reintentando...`);
        await esperar(this.#esperaMs);
      }
    }
  }
}

module.exports = ConReintentos;
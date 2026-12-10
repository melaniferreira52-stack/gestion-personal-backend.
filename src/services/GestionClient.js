const AppError = require('../utils/AppError');

class GestionClient {
  async obtener(ruta, token) {
    const base = process.env.GESTION_URL;
    if (!base) {
      console.error('Falta la variable GESTION_URL');
      throw new AppError(500, 'Error interno del servidor');
    }

    let respuesta;
    try {
      respuesta = await fetch(`${base.replace(/\/+$/, '')}${ruta}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        signal: AbortSignal.timeout(Number(process.env.GESTION_TIMEOUT_MS) || 25000),
      });
    } catch (error) {
      console.error(`Gestión no responde (${ruta}):`, error.message);
      throw new AppError(503, 'El servicio de gestión de personal no responde');
    }

    if (!respuesta.ok) {
      console.error(`Gestión respondió ${respuesta.status} en ${ruta}`);
      throw new AppError(502, 'El servicio de gestión de personal devolvió un error');
    }

    try {
      return await respuesta.json();
    } catch (error) {
      throw new AppError(502, 'Respuesta no válida del servicio de gestión de personal');
    }
  }
}

module.exports = GestionClient;
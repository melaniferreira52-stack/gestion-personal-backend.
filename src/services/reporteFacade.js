const AppError = require('../utils/AppError');
const GestionClient = require('./GestionClient');
const ConReintentos = require('./ConReintentos');
const GeneradorPdf = require('./generadorPdf');
const PersonaReporte = require('../models/PersonaReporte');

class ReporteFacade {
  #gestion = new ConReintentos(new GestionClient());
  #generador = new GeneradorPdf();

  async generarReporte({ token, correo }) {
    const personas = await this.#reunirPersonas(token);
    return this.#generador.crear({ personas, correo });
  }

  async #reunirPersonas(token) {
    const [usuarios, telefonos, perfiles, redes] = await Promise.all([
      this.#gestion.obtener('/api/usuarios', token),
      this.#gestion.obtener('/api/telefonos', token),
      this.#gestion.obtener('/api/perfiles-sociales', token),
      this.#gestion.obtener('/api/redes-sociales', token),
    ]);

    if (![usuarios, telefonos, perfiles, redes].every(Array.isArray)) {
      throw new AppError(502, 'Respuesta no válida del servicio de gestión de personal');
    }

    const nombreDeRed = new Map(redes.map((r) => [r.id, r.nombre]));

    return usuarios.map((usuario) => {
      const susTelefonos = telefonos.filter((t) => t.usuario_id === usuario.id);
      const susPerfiles = perfiles
        .filter((p) => p.usuario_id === usuario.id)
        .map((p) => ({
          red: nombreDeRed.get(p.red_social_id) || 'Red desconocida',
          url: p.url_perfil,
        }));
      return new PersonaReporte(usuario, susTelefonos, susPerfiles);
    });
  }
}

module.exports = ReporteFacade;
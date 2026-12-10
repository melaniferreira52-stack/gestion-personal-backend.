function formatearFecha(valor) {
  const [anio, mes, dia] = String(valor).slice(0, 10).split('-');
  return `${dia}/${mes}/${anio}`;
}

class PersonaReporte {
  #nombreCompleto;
  #fechaNacimiento;
  #edad;
  #ciudad;
  #telefonos;
  #perfiles;

  constructor(usuario, telefonos, perfiles) {
    this.#nombreCompleto = [
      usuario.primer_nombre,
      usuario.segundo_nombre,
      usuario.primer_apellido,
      usuario.segundo_apellido,
    ]
      .filter(Boolean)
      .join(' ');
    this.#fechaNacimiento = formatearFecha(usuario.fecha_nacimiento);
    this.#edad = usuario.edad;
    this.#ciudad = usuario.ciudad_domicilio;
    this.#telefonos = telefonos.map((t) => ({
      numero: t.numero_telefono,
      tipo: t.tipo_telefono,
      activo: t.activo === 1,
    }));
    this.#perfiles = perfiles;
  }

  get nombreCompleto() { return this.#nombreCompleto; }
  get fechaNacimiento() { return this.#fechaNacimiento; }
  get edad() { return this.#edad; }
  get ciudad() { return this.#ciudad; }
  get telefonos() { return this.#telefonos; }
  get perfiles() { return this.#perfiles; }
}

module.exports = PersonaReporte;
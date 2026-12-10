const PDFDocument = require('pdfkit');

class GeneradorPdf {
  crear({ personas, correo }) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'A4',
          margins: { top: 50, bottom: 60, left: 50, right: 50 },
          bufferPages: true,
          info: { Title: 'Reporte de personal' },
        });
        const partes = [];
        doc.on('data', (parte) => partes.push(parte));
        doc.on('end', () => resolve(Buffer.concat(partes)));
        doc.on('error', reject);

        this.#dibujar(doc, personas, correo);
        this.#numerarPaginas(doc);
        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  #asegurarEspacio(doc, necesario) {
    if (doc.y + necesario > doc.page.height - doc.page.margins.bottom) {
      doc.addPage();
    }
  }

  #linea(doc, texto, nivel = 0) {
    const izq = doc.page.margins.left + nivel * 14;
    const ancho = doc.page.width - doc.page.margins.right - izq;
    doc.text(texto, izq, doc.y, { width: ancho });
    doc.x = doc.page.margins.left;
  }

  #dibujar(doc, personas, correo) {
    const izq = doc.page.margins.left;
    const der = doc.page.width - doc.page.margins.right;
    const generado = new Date().toLocaleString('es-CO', {
      timeZone: 'America/Bogota',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    doc.fillColor('black').font('Helvetica-Bold').fontSize(20)
      .text('Reporte de personal', { align: 'center' });
    doc.moveDown(0.8);

    doc.font('Helvetica').fontSize(10);
    this.#linea(doc, `Fecha y hora de generación: ${generado}`);
    this.#linea(doc, `Solicitado por: ${correo}`);
    this.#linea(doc, `Total de personas: ${personas.length}`);
    doc.moveDown(0.8);
    doc.moveTo(izq, doc.y).lineTo(der, doc.y).strokeColor('#999999').stroke();
    doc.moveDown(0.8);

    if (personas.length === 0) {
      doc.font('Helvetica-Oblique').fontSize(11);
      this.#linea(doc, 'No hay personas registradas.');
      return;
    }

    for (const persona of personas) {
      const lineasTel = Math.max(1, persona.telefonos.length);
      const lineasPer = Math.max(1, persona.perfiles.length);
      this.#asegurarEspacio(doc, (4 + lineasTel + lineasPer) * 15 + 20);

      doc.font('Helvetica-Bold').fontSize(12);
      this.#linea(doc, persona.nombreCompleto);

      doc.font('Helvetica').fontSize(10);
      this.#linea(
        doc,
        `Fecha de nacimiento: ${persona.fechaNacimiento}   |   Edad: ${persona.edad}   |   Ciudad: ${persona.ciudad}`
      );
      doc.moveDown(0.3);

      doc.font('Helvetica-Bold');
      this.#linea(doc, 'Teléfonos');
      doc.font('Helvetica');
      if (persona.telefonos.length === 0) {
        this.#linea(doc, 'Sin registros', 1);
      } else {
        for (const t of persona.telefonos) {
          this.#linea(doc, `${t.numero} - ${t.tipo} - ${t.activo ? 'Activo' : 'Inactivo'}`, 1);
        }
      }
      doc.moveDown(0.3);

      doc.font('Helvetica-Bold');
      this.#linea(doc, 'Perfiles sociales');
      doc.font('Helvetica');
      if (persona.perfiles.length === 0) {
        this.#linea(doc, 'Sin registros', 1);
      } else {
        for (const p of persona.perfiles) {
          this.#linea(doc, `${p.red}: ${p.url}`, 1);
        }
      }

      doc.moveDown(0.8);
      doc.moveTo(izq, doc.y).lineTo(der, doc.y).strokeColor('#cccccc').stroke();
      doc.moveDown(0.8);
    }
  }

  #numerarPaginas(doc) {
    const rango = doc.bufferedPageRange();
    for (let i = rango.start; i < rango.start + rango.count; i += 1) {
      doc.switchToPage(i);
      const margenInferior = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;
      doc.font('Helvetica').fontSize(9).fillColor('#666666').text(
        `Página ${i + 1} de ${rango.count}`,
        doc.page.margins.left,
        doc.page.height - 35,
        {
          width: doc.page.width - doc.page.margins.left - doc.page.margins.right,
          align: 'center',
          lineBreak: false,
        }
      );
      doc.page.margins.bottom = margenInferior;
    }
  }
}

module.exports = GeneradorPdf;
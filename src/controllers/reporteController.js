const ReporteFacade = require('../services/reporteFacade');

const fachada = new ReporteFacade();

async function personas(req, res, next) {
  try {
    const token = req.headers.authorization.split(' ')[1];
    const pdf = await fachada.generarReporte({ token, correo: req.cuenta.correo });

    const fecha = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="reporte_personas_${fecha}.pdf"`
    );
    res.send(pdf);
  } catch (error) {
    next(error);
  }
}

module.exports = { personas };
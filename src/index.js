require('dotenv').config();
const express = require('express');
const cors = require('cors');

const { rutaNoEncontrada, errorHandler } = require('./middleware/errorHandler');
const reporteRoutes = require('./routes/reporteRoutes');

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ mensaje: 'Microservicio de reportes activo' });
});

app.use('/api/reportes', reporteRoutes);

app.use(rutaNoEncontrada);
app.use(errorHandler);

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`Reportes en puerto ${PORT}`));
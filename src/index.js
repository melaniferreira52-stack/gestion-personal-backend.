require('dotenv').config();
const express = require('express');
const cors = require('cors');

const verificarToken = require('./middleware/auth');
const { rutaNoEncontrada, errorHandler } = require('./middleware/errorHandler');
const usuarioRoutes = require('./routes/usuarioRoutes');
const telefonoRoutes = require('./routes/telefonoRoutes');
const redSocialRoutes = require('./routes/redSocialRoutes');
const perfilSocialRoutes = require('./routes/perfilSocialRoutes');

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ mensaje: 'Microservicio de gestión de personal activo' });
});

// Todo lo que está bajo /api exige token
app.use('/api', verificarToken);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/telefonos', telefonoRoutes);
app.use('/api/redes-sociales', redSocialRoutes);
app.use('/api/perfiles-sociales', perfilSocialRoutes);
app.use(rutaNoEncontrada);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Gestión de personal en puerto ${PORT}`));
import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { sanitizeInput } from './middleware/validation.js';
import authRoutes from './routes/authRoutes.js';
import clientsRoutes from './routes/clientsRoutes.js';
import loansRoutes from './routes/loansRoutes.js';

const app = express();

// Middleware
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Sanitización de inputs
app.use(sanitizeInput);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Rutas API
app.use('/api/auth', authRoutes);
app.use('/api/clients', clientsRoutes);
app.use('/api/loans', loansRoutes);

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);

  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }

  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({ error: 'No autorizado' });
  }

  res.status(500).json({
    error: config.nodeEnv === 'production'
      ? 'Error interno del servidor'
      : err.message,
  });
});

// Iniciar servidor
const PORT = config.port;

app.listen(PORT, () => {
  console.log(`
    🚀 Servidor corriendo en puerto ${PORT}
    📝 Modo: ${config.nodeEnv}
    🌐 Frontend: ${config.frontendUrl}
    🔐 RENIEC Mock: ${config.reniec.useMock ? 'Activo' : 'Desactivado'}
  `);
});

export default app;

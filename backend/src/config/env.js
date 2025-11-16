import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',

  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },

  database: {
    url: process.env.DATABASE_URL,
  },

  reniec: {
    apiUrl: process.env.RENIEC_API_URL || 'https://api.apis.net.pe/v1/dni',
    apiKey: process.env.RENIEC_API_KEY || '',
    useMock: process.env.RENIEC_USE_MOCK === 'true',
  },

  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    user: process.env.SMTP_USER || '',
    password: process.env.SMTP_PASSWORD || '',
    from: process.env.SMTP_FROM || 'Sistema de Préstamos <noreply@loansystem.com>',
  },

  thresholds: {
    declaracion5000: parseFloat(process.env.THRESHOLD_DECLARACION_5000 || '5000'),
    declaracion10000: parseFloat(process.env.THRESHOLD_DECLARACION_10000 || '10000'),
  },
};

import express from 'express';
import { body } from 'express-validator';
import { login, getMe } from '../controllers/authController.js';
import { authenticateToken } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validation.js';

const router = express.Router();

/**
 * POST /api/auth/login
 * Login de administrador
 */
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Email inválido'),
    body('password').notEmpty().withMessage('Contraseña requerida'),
    handleValidationErrors,
  ],
  login
);

/**
 * GET /api/auth/me
 * Obtener datos del admin autenticado
 */
router.get('/me', authenticateToken, getMe);

export default router;

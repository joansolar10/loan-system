import express from 'express';
import { body } from 'express-validator';
import {
  createLoan,
  listLoans,
  getLoan,
  getSchedule,
  downloadSchedulePDF,
  emailSchedule,
  payInstallment,
  getDeclarations,
  downloadDeclarationPDF,
  getDashboardStats,
} from '../controllers/loansController.js';
import { authenticateToken } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validation.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

/**
 * GET /api/loans/dashboard/stats
 * Obtener estadísticas del dashboard
 */
router.get('/dashboard/stats', getDashboardStats);

/**
 * POST /api/loans
 * Crear nuevo préstamo
 */
router.post(
  '/',
  [
    body('clientId').notEmpty().withMessage('Cliente es requerido'),
    body('monto')
      .isFloat({ min: 100 })
      .withMessage('Monto debe ser mayor a 100'),
    body('tasaAnual')
      .isFloat({ min: 0, max: 100 })
      .withMessage('Tasa anual debe estar entre 0 y 100'),
    body('fechaDesembolso')
      .isISO8601()
      .withMessage('Fecha de desembolso inválida'),
    body('plazoDias')
      .isInt({ min: 30 })
      .withMessage('Plazo debe ser al menos 30 días')
      .custom((value) => value % 30 === 0)
      .withMessage('Plazo debe ser múltiplo de 30'),
    body('numCuotas')
      .isInt({ min: 1 })
      .withMessage('Número de cuotas debe ser al menos 1'),
    handleValidationErrors,
  ],
  createLoan
);

/**
 * GET /api/loans
 * Listar préstamos
 */
router.get('/', listLoans);

/**
 * GET /api/loans/:id
 * Obtener un préstamo específico
 */
router.get('/:id', getLoan);

/**
 * GET /api/loans/:id/schedule
 * Obtener cronograma de un préstamo
 */
router.get('/:id/schedule', getSchedule);

/**
 * GET /api/loans/:id/schedule/pdf
 * Descargar PDF del cronograma
 */
router.get('/:id/schedule/pdf', downloadSchedulePDF);

/**
 * POST /api/loans/:id/schedule/email
 * Enviar cronograma por email
 */
router.post(
  '/:id/schedule/email',
  [
    body('email')
      .optional({ checkFalsy: true })
      .isEmail()
      .withMessage('Email inválido'),
    handleValidationErrors,
  ],
  emailSchedule
);

/**
 * POST /api/loans/:id/installments/:numero/pay
 * Marcar cuota como pagada
 */
router.post(
  '/:id/installments/:numero/pay',
  [
    body('monto')
      .optional({ checkFalsy: true })
      .isFloat({ min: 0 })
      .withMessage('Monto inválido'),
    body('fecha')
      .optional({ checkFalsy: true })
      .isISO8601()
      .withMessage('Fecha inválida'),
    handleValidationErrors,
  ],
  payInstallment
);

/**
 * GET /api/loans/:id/declarations
 * Obtener declaraciones juradas de un préstamo
 */
router.get('/:id/declarations', getDeclarations);

/**
 * GET /api/loans/:id/declarations/:declarationId/pdf
 * Descargar PDF de declaración jurada
 */
router.get('/:id/declarations/:declarationId/pdf', downloadDeclarationPDF);

export default router;

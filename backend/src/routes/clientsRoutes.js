import express from 'express';
import { body } from 'express-validator';
import {
  searchDNI,
  createClient,
  listClients,
  getClient,
  updateClient,
} from '../controllers/clientsController.js';
import { authenticateToken } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validation.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

/**
 * POST /api/clients/search-dni
 * Buscar información de DNI en RENIEC
 */
router.post(
  '/search-dni',
  [
    body('dni')
      .matches(/^\d{8}$/)
      .withMessage('DNI debe tener 8 dígitos numéricos'),
    handleValidationErrors,
  ],
  searchDNI
);

/**
 * POST /api/clients
 * Crear nuevo cliente
 */
router.post(
  '/',
  [
    body('dni')
      .matches(/^\d{8}$/)
      .withMessage('DNI debe tener 8 dígitos numéricos'),
    body('nombreCompleto')
      .notEmpty()
      .withMessage('Nombre completo es requerido')
      .isLength({ min: 3, max: 200 })
      .withMessage('Nombre debe tener entre 3 y 200 caracteres'),
    body('email')
      .optional({ checkFalsy: true })
      .isEmail()
      .withMessage('Email inválido'),
    body('telefono')
      .optional({ checkFalsy: true })
      .isLength({ min: 6, max: 20 })
      .withMessage('Teléfono inválido'),
    handleValidationErrors,
  ],
  createClient
);

/**
 * GET /api/clients
 * Listar clientes
 */
router.get('/', listClients);

/**
 * GET /api/clients/:id
 * Obtener un cliente específico
 */
router.get('/:id', getClient);

/**
 * PUT /api/clients/:id
 * Actualizar cliente
 */
router.put(
  '/:id',
  [
    body('nombreCompleto')
      .notEmpty()
      .withMessage('Nombre completo es requerido')
      .isLength({ min: 3, max: 200 })
      .withMessage('Nombre debe tener entre 3 y 200 caracteres'),
    body('email')
      .optional({ checkFalsy: true })
      .isEmail()
      .withMessage('Email inválido'),
    body('telefono')
      .optional({ checkFalsy: true })
      .isLength({ min: 6, max: 20 })
      .withMessage('Teléfono inválido'),
    handleValidationErrors,
  ],
  updateClient
);

export default router;

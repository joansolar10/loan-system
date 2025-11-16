import { PrismaClient } from '@prisma/client';
import { consultarDNI } from '../services/reniecService.js';

const prisma = new PrismaClient();

/**
 * Buscar cliente por DNI en RENIEC
 * POST /api/clients/search-dni
 */
export async function searchDNI(req, res) {
  try {
    const { dni } = req.body;

    // Validar formato DNI
    if (!/^\d{8}$/.test(dni)) {
      return res.status(400).json({ error: 'DNI debe tener 8 dígitos numéricos' });
    }

    // Consultar RENIEC
    const reniecData = await consultarDNI(dni);

    // Verificar si ya existe el cliente
    const existingClient = await prisma.client.findUnique({
      where: { dni },
    });

    res.json({
      success: true,
      data: reniecData,
      existingClient: existingClient || null,
    });
  } catch (error) {
    console.error('Error buscando DNI:', error);
    res.status(400).json({ error: error.message });
  }
}

/**
 * Crear nuevo cliente
 * POST /api/clients
 */
export async function createClient(req, res) {
  try {
    const { dni, nombreCompleto, email, telefono } = req.body;

    // Validar DNI
    if (!/^\d{8}$/.test(dni)) {
      return res.status(400).json({ error: 'DNI debe tener 8 dígitos numéricos' });
    }

    // Verificar si ya existe
    const existing = await prisma.client.findUnique({
      where: { dni },
    });

    if (existing) {
      return res.status(400).json({ error: 'Ya existe un cliente con este DNI' });
    }

    // Crear cliente
    const client = await prisma.client.create({
      data: {
        dni,
        nombreCompleto,
        email: email || null,
        telefono: telefono || null,
      },
    });

    res.status(201).json({
      success: true,
      client,
    });
  } catch (error) {
    console.error('Error creando cliente:', error);
    res.status(500).json({ error: 'Error al crear cliente' });
  }
}

/**
 * Listar todos los clientes
 * GET /api/clients
 */
export async function listClients(req, res) {
  try {
    const { page = 1, limit = 10, search } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const where = search
      ? {
          OR: [
            { dni: { contains: search } },
            { nombreCompleto: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    const [clients, total] = await Promise.all([
      prisma.client.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: { loans: true },
          },
        },
      }),
      prisma.client.count({ where }),
    ]);

    res.json({
      success: true,
      clients,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Error listando clientes:', error);
    res.status(500).json({ error: 'Error al listar clientes' });
  }
}

/**
 * Obtener un cliente por ID
 * GET /api/clients/:id
 */
export async function getClient(req, res) {
  try {
    const { id } = req.params;

    const client = await prisma.client.findUnique({
      where: { id },
      include: {
        loans: {
          orderBy: { createdAt: 'desc' },
          include: {
            _count: {
              select: { installments: true },
            },
          },
        },
      },
    });

    if (!client) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    res.json({
      success: true,
      client,
    });
  } catch (error) {
    console.error('Error obteniendo cliente:', error);
    res.status(500).json({ error: 'Error al obtener cliente' });
  }
}

/**
 * Actualizar cliente
 * PUT /api/clients/:id
 */
export async function updateClient(req, res) {
  try {
    const { id } = req.params;
    const { nombreCompleto, email, telefono } = req.body;

    const client = await prisma.client.update({
      where: { id },
      data: {
        nombreCompleto,
        email: email || null,
        telefono: telefono || null,
      },
    });

    res.json({
      success: true,
      client,
    });
  } catch (error) {
    console.error('Error actualizando cliente:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    res.status(500).json({ error: 'Error al actualizar cliente' });
  }
}

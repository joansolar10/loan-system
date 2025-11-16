import { PrismaClient } from '@prisma/client';
import { generarCronogramaFrances, calcularTotales } from '../utils/loanCalculator.js';
import { generarPDFCronograma, generarPDFDeclaracion, guardarPDF } from '../services/pdfService.js';
import { enviarCronograma, enviarDeclaracionJurada } from '../services/emailService.js';
import { config } from '../config/env.js';

const prisma = new PrismaClient();

/**
 * Crear un nuevo préstamo
 * POST /api/loans
 */
export async function createLoan(req, res) {
  try {
    const {
      clientId,
      monto,
      tasaAnual,
      fechaDesembolso,
      plazoDias,
      numCuotas,
    } = req.body;

    // Validaciones
    if (plazoDias % 30 !== 0) {
      return res.status(400).json({ error: 'El plazo debe ser múltiplo de 30 días' });
    }

    const expectedCuotas = plazoDias / 30;
    if (numCuotas !== expectedCuotas) {
      return res.status(400).json({
        error: `El número de cuotas debe ser ${expectedCuotas} para un plazo de ${plazoDias} días`,
      });
    }

    // Verificar que el cliente existe
    const client = await prisma.client.findUnique({
      where: { id: clientId },
    });

    if (!client) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    // Generar cronograma
    const cronograma = generarCronogramaFrances({
      monto: parseFloat(monto),
      tasaAnual: parseFloat(tasaAnual),
      fechaDesembolso: new Date(fechaDesembolso),
      numCuotas: parseInt(numCuotas),
    });

    // Crear préstamo en una transacción
    const loan = await prisma.$transaction(async (tx) => {
      // Crear préstamo
      const newLoan = await tx.loan.create({
        data: {
          clientId,
          monto: parseFloat(monto),
          tasaAnual: parseFloat(tasaAnual),
          fechaDesembolso: new Date(fechaDesembolso),
          plazoDias: parseInt(plazoDias),
          numCuotas: parseInt(numCuotas),
          estado: 'ACTIVO',
          createdBy: req.user.adminId,
        },
      });

      // Crear cuotas del cronograma
      const installments = cronograma.map((cuota) => ({
        loanId: newLoan.id,
        numero: cuota.numero,
        fechaPago: cuota.fechaPago,
        cuotaTotal: cuota.cuotaTotal,
        amortizacion: cuota.amortizacion,
        interes: cuota.interes,
        saldoRestante: cuota.saldoRestante,
        pagado: false,
      }));

      await tx.installment.createMany({
        data: installments,
      });

      // Generar declaraciones juradas si aplica
      const montoFloat = parseFloat(monto);
      const declarations = [];

      // Declaración para S/ 5,000
      if (montoFloat >= config.thresholds.declaracion5000) {
        const decl5000 = await tx.declaration.create({
          data: {
            loanId: newLoan.id,
            tipo: 'ORIGEN_FONDOS_5000',
            monto: montoFloat,
            umbralAplicado: config.thresholds.declaracion5000,
            firmado: false,
          },
        });
        declarations.push(decl5000);
      }

      // Declaración para S/ 10,000
      if (montoFloat >= config.thresholds.declaracion10000) {
        const decl10000 = await tx.declaration.create({
          data: {
            loanId: newLoan.id,
            tipo: 'ORIGEN_FONDOS_10000',
            monto: montoFloat,
            umbralAplicado: config.thresholds.declaracion10000,
            firmado: false,
          },
        });
        declarations.push(decl10000);
      }

      return { ...newLoan, declarations };
    });

    res.status(201).json({
      success: true,
      loan,
      message: 'Préstamo creado exitosamente',
    });
  } catch (error) {
    console.error('Error creando préstamo:', error);
    res.status(500).json({ error: 'Error al crear préstamo' });
  }
}

/**
 * Listar préstamos
 * GET /api/loans
 */
export async function listLoans(req, res) {
  try {
    const { page = 1, limit = 10, estado, clientId } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const where = {};
    if (estado) where.estado = estado;
    if (clientId) where.clientId = clientId;

    const [loans, total] = await Promise.all([
      prisma.loan.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          client: {
            select: {
              id: true,
              dni: true,
              nombreCompleto: true,
            },
          },
          _count: {
            select: {
              installments: true,
              declarations: true,
            },
          },
        },
      }),
      prisma.loan.count({ where }),
    ]);

    res.json({
      success: true,
      loans,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Error listando préstamos:', error);
    res.status(500).json({ error: 'Error al listar préstamos' });
  }
}

/**
 * Obtener un préstamo por ID
 * GET /api/loans/:id
 */
export async function getLoan(req, res) {
  try {
    const { id } = req.params;

    const loan = await prisma.loan.findUnique({
      where: { id },
      include: {
        client: true,
        installments: {
          orderBy: { numero: 'asc' },
        },
        declarations: true,
        createdByUser: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });

    if (!loan) {
      return res.status(404).json({ error: 'Préstamo no encontrado' });
    }

    res.json({
      success: true,
      loan,
    });
  } catch (error) {
    console.error('Error obteniendo préstamo:', error);
    res.status(500).json({ error: 'Error al obtener préstamo' });
  }
}

/**
 * Obtener cronograma de un préstamo
 * GET /api/loans/:id/schedule
 */
export async function getSchedule(req, res) {
  try {
    const { id } = req.params;

    const loan = await prisma.loan.findUnique({
      where: { id },
      include: {
        installments: {
          orderBy: { numero: 'asc' },
        },
      },
    });

    if (!loan) {
      return res.status(404).json({ error: 'Préstamo no encontrado' });
    }

    const totales = calcularTotales(loan.installments);

    res.json({
      success: true,
      installments: loan.installments,
      totales,
    });
  } catch (error) {
    console.error('Error obteniendo cronograma:', error);
    res.status(500).json({ error: 'Error al obtener cronograma' });
  }
}

/**
 * Generar y descargar PDF del cronograma
 * GET /api/loans/:id/schedule/pdf
 */
export async function downloadSchedulePDF(req, res) {
  try {
    const { id } = req.params;

    const loan = await prisma.loan.findUnique({
      where: { id },
      include: {
        client: true,
        installments: {
          orderBy: { numero: 'asc' },
        },
      },
    });

    if (!loan) {
      return res.status(404).json({ error: 'Préstamo no encontrado' });
    }

    const totales = calcularTotales(loan.installments);

    // Generar PDF
    const pdfBuffer = await generarPDFCronograma(
      loan,
      loan.client,
      loan.installments,
      totales
    );

    // Enviar como descarga
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=cronograma_${loan.id.substring(0, 8)}.pdf`
    );
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Error generando PDF cronograma:', error);
    res.status(500).json({ error: 'Error al generar PDF del cronograma' });
  }
}

/**
 * Enviar cronograma por email
 * POST /api/loans/:id/schedule/email
 */
export async function emailSchedule(req, res) {
  try {
    const { id } = req.params;
    const { email } = req.body;

    const loan = await prisma.loan.findUnique({
      where: { id },
      include: {
        client: true,
        installments: {
          orderBy: { numero: 'asc' },
        },
      },
    });

    if (!loan) {
      return res.status(404).json({ error: 'Préstamo no encontrado' });
    }

    const totales = calcularTotales(loan.installments);

    // Generar PDF
    const pdfBuffer = await generarPDFCronograma(
      loan,
      loan.client,
      loan.installments,
      totales
    );

    // Enviar email
    const targetEmail = email || loan.client.email;

    if (!targetEmail) {
      return res.status(400).json({ error: 'No hay email de destino' });
    }

    await enviarCronograma({
      to: targetEmail,
      clientName: loan.client.nombreCompleto,
      loanId: loan.id,
      monto: loan.monto,
      pdfBuffer,
    });

    res.json({
      success: true,
      message: `Cronograma enviado a ${targetEmail}`,
    });
  } catch (error) {
    console.error('Error enviando cronograma:', error);
    res.status(500).json({ error: error.message || 'Error al enviar cronograma' });
  }
}

/**
 * Marcar cuota como pagada
 * POST /api/loans/:id/installments/:numero/pay
 */
export async function payInstallment(req, res) {
  try {
    const { id, numero } = req.params;
    const { monto, fecha } = req.body;

    const installment = await prisma.installment.findFirst({
      where: {
        loanId: id,
        numero: parseInt(numero),
      },
    });

    if (!installment) {
      return res.status(404).json({ error: 'Cuota no encontrada' });
    }

    if (installment.pagado) {
      return res.status(400).json({ error: 'Esta cuota ya está marcada como pagada' });
    }

    const updated = await prisma.installment.update({
      where: { id: installment.id },
      data: {
        pagado: true,
        fechaPagoReal: fecha ? new Date(fecha) : new Date(),
        montoPagadoReal: monto ? parseFloat(monto) : installment.cuotaTotal,
      },
    });

    // Verificar si todas las cuotas están pagadas
    const allInstallments = await prisma.installment.findMany({
      where: { loanId: id },
    });

    const allPaid = allInstallments.every(inst => inst.pagado);

    if (allPaid) {
      await prisma.loan.update({
        where: { id },
        data: { estado: 'PAGADO' },
      });
    }

    res.json({
      success: true,
      installment: updated,
      message: 'Cuota marcada como pagada',
    });
  } catch (error) {
    console.error('Error marcando cuota como pagada:', error);
    res.status(500).json({ error: 'Error al marcar cuota como pagada' });
  }
}

/**
 * Obtener declaraciones juradas de un préstamo
 * GET /api/loans/:id/declarations
 */
export async function getDeclarations(req, res) {
  try {
    const { id } = req.params;

    const declarations = await prisma.declaration.findMany({
      where: { loanId: id },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      declarations,
    });
  } catch (error) {
    console.error('Error obteniendo declaraciones:', error);
    res.status(500).json({ error: 'Error al obtener declaraciones' });
  }
}

/**
 * Generar y descargar PDF de declaración jurada
 * GET /api/loans/:id/declarations/:declarationId/pdf
 */
export async function downloadDeclarationPDF(req, res) {
  try {
    const { id, declarationId } = req.params;

    const declaration = await prisma.declaration.findFirst({
      where: {
        id: declarationId,
        loanId: id,
      },
      include: {
        loan: {
          include: {
            client: true,
          },
        },
      },
    });

    if (!declaration) {
      return res.status(404).json({ error: 'Declaración no encontrada' });
    }

    // Generar PDF
    const pdfBuffer = await generarPDFDeclaracion(
      declaration.loan,
      declaration.loan.client,
      declaration
    );

    // Guardar path si no existe
    if (!declaration.pdfPath) {
      const filename = `declaracion_${declaration.tipo}_${declaration.id.substring(0, 8)}.pdf`;
      const filepath = await guardarPDF(pdfBuffer, filename);

      await prisma.declaration.update({
        where: { id: declaration.id },
        data: { pdfPath: filepath },
      });
    }

    // Enviar como descarga
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=declaracion_${declaration.tipo}.pdf`
    );
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Error generando PDF declaración:', error);
    res.status(500).json({ error: 'Error al generar PDF de declaración' });
  }
}

/**
 * Dashboard - Estadísticas generales
 * GET /api/loans/dashboard/stats
 */
export async function getDashboardStats(req, res) {
  try {
    const [
      totalLoans,
      activeLoans,
      paidLoans,
      totalClients,
      upcomingPayments,
      totalMonto,
    ] = await Promise.all([
      prisma.loan.count(),
      prisma.loan.count({ where: { estado: 'ACTIVO' } }),
      prisma.loan.count({ where: { estado: 'PAGADO' } }),
      prisma.client.count(),
      prisma.installment.findMany({
        where: {
          pagado: false,
          fechaPago: {
            gte: new Date(),
            lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // próximos 30 días
          },
        },
        include: {
          loan: {
            include: {
              client: {
                select: {
                  nombreCompleto: true,
                  dni: true,
                },
              },
            },
          },
        },
        orderBy: { fechaPago: 'asc' },
        take: 10,
      }),
      prisma.loan.aggregate({
        where: { estado: 'ACTIVO' },
        _sum: { monto: true },
      }),
    ]);

    res.json({
      success: true,
      stats: {
        totalLoans,
        activeLoans,
        paidLoans,
        totalClients,
        totalMontoActivo: totalMonto._sum.monto || 0,
        upcomingPayments,
      },
    });
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
}

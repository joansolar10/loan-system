import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

/**
 * Script de seed para crear usuario admin inicial
 */
async function seed() {
  try {
    console.log('🌱 Iniciando seed de base de datos...');

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@loansystem.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';

    // Verificar si ya existe un admin
    const existingAdmin = await prisma.admin.findUnique({
      where: { email: adminEmail },
    });

    if (existingAdmin) {
      console.log('⚠️  Ya existe un administrador con ese email');
      console.log(`   Email: ${adminEmail}`);
      return;
    }

    // Crear hash de contraseña
    const passwordHash = await bcrypt.hash(adminPassword, 10);

    // Crear admin
    const admin = await prisma.admin.create({
      data: {
        email: adminEmail,
        passwordHash,
      },
    });

    console.log('✅ Administrador creado exitosamente');
    console.log(`   Email: ${admin.email}`);
    console.log(`   Password: ${adminPassword}`);
    console.log('\n⚠️  IMPORTANTE: Cambie la contraseña después del primer login\n');

    // Crear algunos clientes de prueba
    const clientesPrueba = [
      {
        dni: '12345678',
        nombreCompleto: 'Juan Carlos Pérez García',
        email: 'juan.perez@example.com',
        telefono: '987654321',
      },
      {
        dni: '87654321',
        nombreCompleto: 'María Elena Rodríguez López',
        email: 'maria.rodriguez@example.com',
        telefono: '987654322',
      },
    ];

    for (const cliente of clientesPrueba) {
      const existing = await prisma.client.findUnique({
        where: { dni: cliente.dni },
      });

      if (!existing) {
        await prisma.client.create({ data: cliente });
        console.log(`✅ Cliente de prueba creado: ${cliente.nombreCompleto}`);
      }
    }

    console.log('\n🎉 Seed completado exitosamente\n');
  } catch (error) {
    console.error('❌ Error en seed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

seed();

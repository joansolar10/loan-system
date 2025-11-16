import nodemailer from 'nodemailer';
import { config } from '../config/env.js';

/**
 * Servicio de envío de emails
 */

// Crear transporter una sola vez
let transporter = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: false, // true para 465, false para otros puertos
      auth: {
        user: config.smtp.user,
        pass: config.smtp.password,
      },
    });
  }
  return transporter;
}

/**
 * Envía cronograma de préstamo por email
 * @param {Object} params - Parámetros de email
 * @param {string} params.to - Email destinatario
 * @param {string} params.clientName - Nombre del cliente
 * @param {string} params.loanId - ID del préstamo
 * @param {number} params.monto - Monto del préstamo
 * @param {Buffer} params.pdfBuffer - Buffer del PDF
 * @returns {Promise<Object>} Info del envío
 */
export async function enviarCronograma({ to, clientName, loanId, monto, pdfBuffer }) {
  try {
    const mailOptions = {
      from: config.smtp.from,
      to,
      subject: `Cronograma de Préstamo - ${loanId.substring(0, 8)}`,
      html: `
        <h2>Cronograma de Pagos</h2>
        <p>Estimado/a <strong>${clientName}</strong>,</p>
        <p>Adjuntamos el cronograma de pagos de su préstamo por un monto de <strong>S/ ${monto}</strong>.</p>
        <p>Por favor revise las fechas y montos de cada cuota.</p>
        <br>
        <p>Atentamente,</p>
        <p><strong>Sistema de Gestión de Préstamos</strong></p>
      `,
      attachments: [
        {
          filename: `cronograma_${loanId.substring(0, 8)}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf',
        },
      ],
    };

    const info = await getTransporter().sendMail(mailOptions);
    console.log('Email enviado:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error al enviar email:', error);
    throw new Error('No se pudo enviar el email: ' + error.message);
  }
}

/**
 * Envía declaración jurada por email
 * @param {Object} params - Parámetros de email
 * @param {string} params.to - Email destinatario
 * @param {string} params.clientName - Nombre del cliente
 * @param {string} params.tipo - Tipo de declaración
 * @param {number} params.monto - Monto
 * @param {Buffer} params.pdfBuffer - Buffer del PDF
 * @returns {Promise<Object>} Info del envío
 */
export async function enviarDeclaracionJurada({ to, clientName, tipo, monto, pdfBuffer }) {
  try {
    const mailOptions = {
      from: config.smtp.from,
      to,
      subject: `Declaración Jurada - ${tipo}`,
      html: `
        <h2>Declaración Jurada de Origen de Fondos</h2>
        <p>Estimado/a <strong>${clientName}</strong>,</p>
        <p>Adjuntamos la Declaración Jurada de Origen de Fondos correspondiente al préstamo por <strong>S/ ${monto}</strong>.</p>
        <p>Por favor revise, imprima, firme y devuelva este documento.</p>
        <br>
        <p>Atentamente,</p>
        <p><strong>Sistema de Gestión de Préstamos</strong></p>
      `,
      attachments: [
        {
          filename: `declaracion_jurada_${tipo}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf',
        },
      ],
    };

    const info = await getTransporter().sendMail(mailOptions);
    console.log('Email enviado:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error al enviar email:', error);
    throw new Error('No se pudo enviar el email: ' + error.message);
  }
}

/**
 * Envía email de prueba para verificar configuración
 */
export async function enviarEmailPrueba(to) {
  try {
    const mailOptions = {
      from: config.smtp.from,
      to,
      subject: 'Prueba de configuración SMTP',
      text: 'Este es un email de prueba. La configuración SMTP funciona correctamente.',
    };

    const info = await getTransporter().sendMail(mailOptions);
    return info;
  } catch (error) {
    throw new Error('Error en configuración SMTP: ' + error.message);
  }
}

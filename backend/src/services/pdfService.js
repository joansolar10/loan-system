import puppeteer from 'puppeteer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Servicio de generación de PDFs con Puppeteer
 */

/**
 * Genera HTML para el cronograma de pagos
 */
function generarHTMLCronograma(loan, client, installments, totales) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(amount);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 40px;
          color: #333;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 2px solid #2563eb;
          padding-bottom: 20px;
        }
        .header h1 {
          color: #2563eb;
          margin: 0;
        }
        .info-section {
          margin-bottom: 30px;
          background: #f3f4f6;
          padding: 20px;
          border-radius: 8px;
        }
        .info-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
        }
        .info-label {
          font-weight: bold;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
        }
        th {
          background-color: #2563eb;
          color: white;
          padding: 12px;
          text-align: right;
        }
        th:first-child {
          text-align: center;
        }
        td {
          border: 1px solid #ddd;
          padding: 10px;
          text-align: right;
        }
        td:first-child {
          text-align: center;
          font-weight: bold;
        }
        tr:nth-child(even) {
          background-color: #f9fafb;
        }
        .totales {
          background: #f3f4f6;
          padding: 20px;
          border-radius: 8px;
          margin-top: 20px;
        }
        .totales-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          font-size: 16px;
        }
        .totales-row.final {
          font-weight: bold;
          font-size: 18px;
          color: #2563eb;
          border-top: 2px solid #2563eb;
          padding-top: 10px;
          margin-top: 10px;
        }
        .footer {
          margin-top: 40px;
          text-align: center;
          font-size: 12px;
          color: #666;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>CRONOGRAMA DE PAGOS</h1>
        <p>Sistema de Gestión de Préstamos</p>
      </div>

      <div class="info-section">
        <h2>Información del Préstamo</h2>
        <div class="info-row">
          <span class="info-label">Cliente:</span>
          <span>${client.nombreCompleto} (DNI: ${client.dni})</span>
        </div>
        <div class="info-row">
          <span class="info-label">Monto del Préstamo:</span>
          <span>${formatCurrency(loan.monto)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Tasa Anual:</span>
          <span>${loan.tasaAnual}%</span>
        </div>
        <div class="info-row">
          <span class="info-label">Fecha de Desembolso:</span>
          <span>${formatDate(loan.fechaDesembolso)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Plazo:</span>
          <span>${loan.plazoDias} días (${loan.numCuotas} cuotas)</span>
        </div>
        <div class="info-row">
          <span class="info-label">Sistema:</span>
          <span>Cuota Fija (Francés)</span>
        </div>
      </div>

      <h2>Detalle de Cuotas</h2>
      <table>
        <thead>
          <tr>
            <th>Nº</th>
            <th>Fecha de Pago</th>
            <th>Cuota Total</th>
            <th>Amortización</th>
            <th>Interés</th>
            <th>Saldo Restante</th>
          </tr>
        </thead>
        <tbody>
          ${installments.map(inst => `
            <tr>
              <td>${inst.numero}</td>
              <td>${formatDate(inst.fechaPago)}</td>
              <td>${formatCurrency(inst.cuotaTotal)}</td>
              <td>${formatCurrency(inst.amortizacion)}</td>
              <td>${formatCurrency(inst.interes)}</td>
              <td>${formatCurrency(inst.saldoRestante)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="totales">
        <h3>Resumen de Totales</h3>
        <div class="totales-row">
          <span>Total Amortización:</span>
          <span>${formatCurrency(totales.totalAmortizacion)}</span>
        </div>
        <div class="totales-row">
          <span>Total Intereses:</span>
          <span>${formatCurrency(totales.totalInteres)}</span>
        </div>
        <div class="totales-row final">
          <span>Total a Pagar:</span>
          <span>${formatCurrency(totales.totalCuotas)}</span>
        </div>
      </div>

      <div class="footer">
        <p>Documento generado automáticamente el ${formatDate(new Date())}</p>
        <p>Este cronograma tiene validez legal y constituye el compromiso de pago.</p>
      </div>
    </body>
    </html>
  `;
}

/**
 * Genera HTML para la declaración jurada
 */
function generarHTMLDeclaracion(loan, client, declaration) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(amount);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <style>
        body {
          font-family: 'Times New Roman', Times, serif;
          margin: 60px 80px;
          color: #000;
          line-height: 1.8;
        }
        .header {
          text-align: center;
          margin-bottom: 40px;
        }
        .header h1 {
          font-size: 18px;
          font-weight: bold;
          text-decoration: underline;
          margin-bottom: 5px;
        }
        .header h2 {
          font-size: 16px;
          font-weight: bold;
          margin-top: 5px;
        }
        .content {
          text-align: justify;
          font-size: 12px;
        }
        .content p {
          margin-bottom: 15px;
        }
        .declaracion-list {
          margin-left: 40px;
          margin-top: 20px;
          margin-bottom: 20px;
        }
        .declaracion-list li {
          margin-bottom: 10px;
        }
        .firma-section {
          margin-top: 60px;
          text-align: center;
        }
        .firma-linea {
          border-top: 1px solid #000;
          width: 300px;
          margin: 80px auto 10px;
        }
        .datos-declarante {
          margin-top: 40px;
          margin-left: 40px;
        }
        .datos-declarante div {
          margin-bottom: 8px;
        }
        strong {
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>DECLARACIÓN JURADA</h1>
        <h2>ORIGEN DE FONDOS</h2>
      </div>

      <div class="content">
        <div class="datos-declarante">
          <div><strong>Nombre completo:</strong> ${client.nombreCompleto}</div>
          <div><strong>DNI:</strong> ${client.dni}</div>
          ${client.telefono ? `<div><strong>Teléfono:</strong> ${client.telefono}</div>` : ''}
          ${client.email ? `<div><strong>Email:</strong> ${client.email}</div>` : ''}
        </div>

        <p style="margin-top: 30px;">
          Por medio de la presente, yo <strong>${client.nombreCompleto}</strong>, identificado con DNI N° <strong>${client.dni}</strong>,
          declaro bajo juramento que el dinero que estoy recibiendo en calidad de préstamo por el monto de
          <strong>${formatCurrency(loan.monto)}</strong>, proviene de actividades lícitas y tiene el siguiente origen:
        </p>

        <ul class="declaracion-list">
          <li>Ahorros personales provenientes de mi actividad laboral y/o profesional.</li>
          <li>Ingresos derivados de actividades comerciales y/o empresariales lícitas.</li>
          <li>Otros ingresos lícitos debidamente justificables.</li>
        </ul>

        <p>
          Asimismo, declaro conocer las implicancias legales de la Ley N° 27765 - Ley Penal contra el Lavado de Activos,
          y sus modificatorias, así como las normas complementarias sobre prevención del lavado de activos y financiamiento del terrorismo.
        </p>

        <p>
          Declaro que la información proporcionada es verdadera y me comprometo a actualizarla cuando sea necesario.
          Autorizo a la empresa a verificar la información declarada y a tomar las medidas que considere pertinentes.
        </p>

        <p>
          Me comprometo a no utilizar los fondos del préstamo para actividades ilícitas, y declaro conocer que cualquier
          información falsa declarada constituye delito y será sancionada conforme a ley.
        </p>

        <p style="margin-top: 30px;">
          <strong>Monto del préstamo:</strong> ${formatCurrency(loan.monto)}<br>
          <strong>Umbral aplicado:</strong> ${formatCurrency(declaration.umbralAplicado)}<br>
          <strong>Fecha de declaración:</strong> ${formatDate(new Date())}
        </p>

        <div class="firma-section">
          <div class="firma-linea"></div>
          <div><strong>Firma del Declarante</strong></div>
          <div style="margin-top: 10px;">${client.nombreCompleto}</div>
          <div>DNI: ${client.dni}</div>
          <div style="margin-top: 20px;">Fecha: ${formatDate(new Date())}</div>
        </div>

        <p style="margin-top: 60px; font-size: 10px; text-align: center; color: #666;">
          Este documento tiene validez legal y debe ser firmado en presencia de un representante autorizado de la empresa.
        </p>
      </div>
    </body>
    </html>
  `;
}

/**
 * Genera PDF del cronograma de préstamo
 * @param {Object} loan - Datos del préstamo
 * @param {Object} client - Datos del cliente
 * @param {Array} installments - Cuotas del cronograma
 * @param {Object} totales - Totales calculados
 * @returns {Promise<Buffer>} Buffer del PDF
 */
export async function generarPDFCronograma(loan, client, installments, totales) {
  let browser = null;

  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();
    const html = generarHTMLCronograma(loan, client, installments, totales);

    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20mm',
        right: '15mm',
        bottom: '20mm',
        left: '15mm',
      },
    });

    return pdfBuffer;
  } catch (error) {
    console.error('Error generando PDF cronograma:', error);
    throw new Error('No se pudo generar el PDF del cronograma');
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

/**
 * Genera PDF de la declaración jurada
 * @param {Object} loan - Datos del préstamo
 * @param {Object} client - Datos del cliente
 * @param {Object} declaration - Datos de la declaración
 * @returns {Promise<Buffer>} Buffer del PDF
 */
export async function generarPDFDeclaracion(loan, client, declaration) {
  let browser = null;

  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();
    const html = generarHTMLDeclaracion(loan, client, declaration);

    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '25mm',
        right: '20mm',
        bottom: '25mm',
        left: '20mm',
      },
    });

    return pdfBuffer;
  } catch (error) {
    console.error('Error generando PDF declaración:', error);
    throw new Error('No se pudo generar el PDF de la declaración');
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

/**
 * Guarda PDF en el sistema de archivos
 * @param {Buffer} pdfBuffer - Buffer del PDF
 * @param {string} filename - Nombre del archivo
 * @returns {Promise<string>} Path del archivo guardado
 */
export async function guardarPDF(pdfBuffer, filename) {
  const uploadsDir = path.join(__dirname, '../../uploads/pdfs');

  // Crear directorio si no existe
  await fs.mkdir(uploadsDir, { recursive: true });

  const filepath = path.join(uploadsDir, filename);
  await fs.writeFile(filepath, pdfBuffer);

  return filepath;
}

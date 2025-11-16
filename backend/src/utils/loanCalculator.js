/**
 * Calculadora de cronograma de préstamos
 * Implementa sistema francés (cuota constante) por defecto
 */

/**
 * Calcula la tasa de interés por periodo de 30 días
 * @param {number} tasaAnualNominal - Tasa anual en porcentaje (ej: 12 para 12%)
 * @returns {number} Tasa por periodo en decimal
 */
export function calcularTasaPeriodo(tasaAnualNominal) {
  return (tasaAnualNominal / 100) * (30 / 365);
}

/**
 * Calcula la cuota fija usando sistema francés
 * Formula: C = P * (i * (1+i)^n) / ((1+i)^n - 1)
 * @param {number} principal - Monto del préstamo
 * @param {number} tasaPeriodo - Tasa de interés por periodo (decimal)
 * @param {number} numCuotas - Número de cuotas
 * @returns {number} Cuota fija
 */
export function calcularCuotaFija(principal, tasaPeriodo, numCuotas) {
  if (tasaPeriodo === 0) {
    return principal / numCuotas;
  }

  const factor = Math.pow(1 + tasaPeriodo, numCuotas);
  const cuota = principal * (tasaPeriodo * factor) / (factor - 1);

  return Math.round(cuota * 100) / 100; // Redondear a 2 decimales
}

/**
 * Genera el cronograma completo de pagos (sistema francés)
 * @param {Object} params - Parámetros del préstamo
 * @param {number} params.monto - Monto principal
 * @param {number} params.tasaAnual - Tasa anual nominal en %
 * @param {Date} params.fechaDesembolso - Fecha de desembolso
 * @param {number} params.numCuotas - Número de cuotas
 * @returns {Array} Cronograma de pagos
 */
export function generarCronogramaFrances(params) {
  const { monto, tasaAnual, fechaDesembolso, numCuotas } = params;

  const tasaPeriodo = calcularTasaPeriodo(tasaAnual);
  const cuotaFija = calcularCuotaFija(monto, tasaPeriodo, numCuotas);

  let saldoRestante = parseFloat(monto);
  const cronograma = [];

  for (let i = 1; i <= numCuotas; i++) {
    // Calcular interés del periodo
    const interes = Math.round(saldoRestante * tasaPeriodo * 100) / 100;

    // Calcular amortización
    let amortizacion = Math.round((cuotaFija - interes) * 100) / 100;

    // Para la última cuota, ajustar para cuadrar centavos
    if (i === numCuotas) {
      amortizacion = saldoRestante;
    }

    const cuotaTotal = Math.round((amortizacion + interes) * 100) / 100;

    // Calcular fecha de pago (30 días * número de cuota)
    const fechaPago = new Date(fechaDesembolso);
    fechaPago.setDate(fechaPago.getDate() + (30 * i));

    // Actualizar saldo
    const nuevoSaldo = Math.max(0, Math.round((saldoRestante - amortizacion) * 100) / 100);

    cronograma.push({
      numero: i,
      fechaPago,
      cuotaTotal,
      amortizacion,
      interes,
      saldoRestante: nuevoSaldo,
    });

    saldoRestante = nuevoSaldo;
  }

  return cronograma;
}

/**
 * Calcula totales del cronograma para validación
 * @param {Array} cronograma - Cronograma generado
 * @returns {Object} Totales
 */
export function calcularTotales(cronograma) {
  return cronograma.reduce(
    (acc, cuota) => ({
      totalAmortizacion: acc.totalAmortizacion + parseFloat(cuota.amortizacion),
      totalInteres: acc.totalInteres + parseFloat(cuota.interes),
      totalCuotas: acc.totalCuotas + parseFloat(cuota.cuotaTotal),
    }),
    { totalAmortizacion: 0, totalInteres: 0, totalCuotas: 0 }
  );
}

/**
 * Sistema alternativo: Interés simple (para referencia)
 * No implementado por defecto, pero documentado para cambio futuro
 */
export function generarCronogramaIntereSimple(params) {
  const { monto, tasaAnual, fechaDesembolso, numCuotas } = params;

  const tasaPeriodo = calcularTasaPeriodo(tasaAnual);
  const interesPorCuota = Math.round(monto * tasaPeriodo * 100) / 100;
  const amortizacionPorCuota = Math.round((monto / numCuotas) * 100) / 100;

  let saldoRestante = parseFloat(monto);
  const cronograma = [];

  for (let i = 1; i <= numCuotas; i++) {
    let amortizacion = amortizacionPorCuota;

    // Última cuota ajusta centavos
    if (i === numCuotas) {
      amortizacion = saldoRestante;
    }

    const cuotaTotal = Math.round((amortizacion + interesPorCuota) * 100) / 100;

    const fechaPago = new Date(fechaDesembolso);
    fechaPago.setDate(fechaPago.getDate() + (30 * i));

    const nuevoSaldo = Math.max(0, Math.round((saldoRestante - amortizacion) * 100) / 100);

    cronograma.push({
      numero: i,
      fechaPago,
      cuotaTotal,
      amortizacion,
      interes: interesPorCuota,
      saldoRestante: nuevoSaldo,
    });

    saldoRestante = nuevoSaldo;
  }

  return cronograma;
}

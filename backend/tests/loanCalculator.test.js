/**
 * Tests unitarios para loanCalculator.js
 * Ejecutar con: npm test
 */

import {
  calcularTasaPeriodo,
  calcularCuotaFija,
  generarCronogramaFrances,
  calcularTotales,
} from '../src/utils/loanCalculator.js';

describe('Loan Calculator - Sistema Francés', () => {
  describe('calcularTasaPeriodo', () => {
    test('Debería calcular tasa periodo para 12% anual', () => {
      const tasaPeriodo = calcularTasaPeriodo(12);
      // 12% * (30/365) = 0.9863%
      expect(tasaPeriodo).toBeCloseTo(0.009863, 5);
    });

    test('Debería calcular tasa periodo para 18% anual', () => {
      const tasaPeriodo = calcularTasaPeriodo(18);
      // 18% * (30/365) = 1.4795%
      expect(tasaPeriodo).toBeCloseTo(0.014795, 5);
    });

    test('Debería retornar 0 para tasa 0%', () => {
      const tasaPeriodo = calcularTasaPeriodo(0);
      expect(tasaPeriodo).toBe(0);
    });
  });

  describe('calcularCuotaFija', () => {
    test('Debería calcular cuota fija correctamente (P=1000, i=1%, n=3)', () => {
      const cuota = calcularCuotaFija(1000, 0.01, 3);
      // Cuota esperada: ~340.02
      expect(cuota).toBeCloseTo(340.02, 2);
    });

    test('Debería calcular cuota sin interés', () => {
      const cuota = calcularCuotaFija(900, 0, 3);
      expect(cuota).toBe(300); // 900 / 3
    });

    test('Debería calcular cuota para préstamo real (S/ 2000, 12% anual, 90 días)', () => {
      const tasaPeriodo = calcularTasaPeriodo(12);
      const cuota = calcularCuotaFija(2000, tasaPeriodo, 3);
      // Esperamos aproximadamente 673.33
      expect(cuota).toBeGreaterThan(670);
      expect(cuota).toBeLessThan(680);
    });
  });

  describe('generarCronogramaFrances', () => {
    test('Debería generar cronograma de 3 cuotas correctamente', () => {
      const fechaDesembolso = new Date('2024-01-01');
      const cronograma = generarCronogramaFrances({
        monto: 1000,
        tasaAnual: 12,
        fechaDesembolso,
        numCuotas: 3,
      });

      // Verificar cantidad de cuotas
      expect(cronograma).toHaveLength(3);

      // Verificar estructura de cada cuota
      cronograma.forEach((cuota, index) => {
        expect(cuota).toHaveProperty('numero', index + 1);
        expect(cuota).toHaveProperty('fechaPago');
        expect(cuota).toHaveProperty('cuotaTotal');
        expect(cuota).toHaveProperty('amortizacion');
        expect(cuota).toHaveProperty('interes');
        expect(cuota).toHaveProperty('saldoRestante');
      });

      // Verificar que el saldo final sea 0
      expect(cronograma[2].saldoRestante).toBe(0);
    });

    test('Debería calcular fechas de pago correctamente (30 días cada una)', () => {
      const fechaDesembolso = new Date('2024-01-01');
      const cronograma = generarCronogramaFrances({
        monto: 1000,
        tasaAnual: 12,
        fechaDesembolso,
        numCuotas: 3,
      });

      // Primera cuota: 30 días después
      expect(cronograma[0].fechaPago).toEqual(new Date('2024-01-31'));

      // Segunda cuota: 60 días después
      expect(cronograma[1].fechaPago).toEqual(new Date('2024-03-01'));

      // Tercera cuota: 90 días después
      expect(cronograma[2].fechaPago).toEqual(new Date('2024-03-31'));
    });

    test('Debería sumar amortizaciones = monto principal', () => {
      const cronograma = generarCronogramaFrances({
        monto: 2000,
        tasaAnual: 12,
        fechaDesembolso: new Date('2024-01-01'),
        numCuotas: 3,
      });

      const totales = calcularTotales(cronograma);

      // La suma de amortizaciones debe ser igual al monto principal
      expect(totales.totalAmortizacion).toBeCloseTo(2000, 2);
    });

    test('Debería generar cronograma para S/ 2000 a 12% anual, 90 días (ejemplo del spec)', () => {
      const cronograma = generarCronogramaFrances({
        monto: 2000,
        tasaAnual: 12,
        fechaDesembolso: new Date('2024-01-15'),
        numCuotas: 3,
      });

      expect(cronograma).toHaveLength(3);

      // Verificar que hay intereses
      const totales = calcularTotales(cronograma);
      expect(totales.totalInteres).toBeGreaterThan(0);

      // Total pagado = principal + intereses
      expect(totales.totalCuotas).toBeGreaterThan(2000);

      // Verificar estructura
      cronograma.forEach((cuota) => {
        expect(cuota.cuotaTotal).toBeGreaterThan(0);
        expect(cuota.amortizacion).toBeGreaterThan(0);
        expect(cuota.interes).toBeGreaterThan(0);
      });
    });

    test('Debería reducir saldo en cada cuota', () => {
      const cronograma = generarCronogramaFrances({
        monto: 3000,
        tasaAnual: 15,
        fechaDesembolso: new Date('2024-01-01'),
        numCuotas: 6,
      });

      for (let i = 0; i < cronograma.length - 1; i++) {
        expect(cronograma[i].saldoRestante).toBeGreaterThan(
          cronograma[i + 1].saldoRestante
        );
      }
    });
  });

  describe('calcularTotales', () => {
    test('Debería calcular totales correctamente', () => {
      const cronograma = generarCronogramaFrances({
        monto: 1500,
        tasaAnual: 10,
        fechaDesembolso: new Date('2024-01-01'),
        numCuotas: 5,
      });

      const totales = calcularTotales(cronograma);

      expect(totales).toHaveProperty('totalAmortizacion');
      expect(totales).toHaveProperty('totalInteres');
      expect(totales).toHaveProperty('totalCuotas');

      // Total amortización debe ser igual al monto
      expect(totales.totalAmortizacion).toBeCloseTo(1500, 2);

      // Total cuotas debe ser mayor al monto (incluye intereses)
      expect(totales.totalCuotas).toBeGreaterThan(1500);

      // Total cuotas = amortización + intereses
      expect(totales.totalCuotas).toBeCloseTo(
        totales.totalAmortizacion + totales.totalInteres,
        2
      );
    });
  });

  describe('Casos edge', () => {
    test('Debería manejar préstamo de 1 sola cuota', () => {
      const cronograma = generarCronogramaFrances({
        monto: 500,
        tasaAnual: 12,
        fechaDesembolso: new Date('2024-01-01'),
        numCuotas: 1,
      });

      expect(cronograma).toHaveLength(1);
      expect(cronograma[0].saldoRestante).toBe(0);

      const totales = calcularTotales(cronograma);
      expect(totales.totalAmortizacion).toBeCloseTo(500, 2);
    });

    test('Debería manejar préstamo grande (S/ 50,000)', () => {
      const cronograma = generarCronogramaFrances({
        monto: 50000,
        tasaAnual: 15,
        fechaDesembolso: new Date('2024-01-01'),
        numCuotas: 12,
      });

      expect(cronograma).toHaveLength(12);
      expect(cronograma[11].saldoRestante).toBe(0);

      const totales = calcularTotales(cronograma);
      expect(totales.totalAmortizacion).toBeCloseTo(50000, 2);
    });
  });
});

import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Formatea un monto a moneda peruana (Soles)
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
  }).format(amount);
}

/**
 * Formatea una fecha
 */
export function formatDate(date, formatStr = 'dd/MM/yyyy') {
  if (!date) return '-';
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, formatStr, { locale: es });
}

/**
 * Formatea una fecha con hora
 */
export function formatDateTime(date) {
  return formatDate(date, 'dd/MM/yyyy HH:mm');
}

/**
 * Formatea porcentaje
 */
export function formatPercent(value) {
  return `${Number(value).toFixed(2)}%`;
}

/**
 * Valida DNI peruano (8 dígitos)
 */
export function isValidDNI(dni) {
  return /^\d{8}$/.test(dni);
}

/**
 * Descarga un blob como archivo
 */
export function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

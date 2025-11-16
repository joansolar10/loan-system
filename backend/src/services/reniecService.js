import axios from 'axios';
import { config } from '../config/env.js';

/**
 * Servicio para consultar DNI en RENIEC
 */

// Cache simple en memoria (para producción usar Redis)
const cache = new Map();
const CACHE_TTL = 6 * 60 * 60 * 1000; // 6 horas en milliseconds

/**
 * Mock de respuesta RENIEC para pruebas
 */
const mockReniecData = {
  '12345678': 'Juan Carlos Pérez García',
  '87654321': 'María Elena Rodríguez López',
  '11111111': 'Pedro Antonio Silva Martínez',
  '22222222': 'Ana Lucía Torres Vega',
  '33333333': 'Carlos Alberto Ramírez Díaz',
};

/**
 * Consulta DNI en RENIEC (o mock)
 * @param {string} dni - DNI de 8 dígitos
 * @returns {Promise<Object>} Datos del ciudadano
 */
export async function consultarDNI(dni) {
  // Validar formato DNI
  if (!/^\d{8}$/.test(dni)) {
    throw new Error('DNI debe tener 8 dígitos numéricos');
  }

  // Verificar cache
  const cached = cache.get(dni);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  let result;

  // Modo mock o API real
  if (config.reniec.useMock) {
    result = await consultarDNIMock(dni);
  } else {
    result = await consultarDNIReal(dni);
  }

  // Guardar en cache
  cache.set(dni, {
    data: result,
    timestamp: Date.now(),
  });

  return result;
}

/**
 * Consulta mock (para desarrollo/pruebas)
 */
async function consultarDNIMock(dni) {
  // Simular delay de red
  await new Promise(resolve => setTimeout(resolve, 500));

  const nombreCompleto = mockReniecData[dni];

  if (!nombreCompleto) {
    throw new Error('DNI no encontrado en RENIEC (mock)');
  }

  return {
    dni,
    nombreCompleto,
    source: 'mock',
  };
}

/**
 * Consulta API real de RENIEC
 * Ejemplo usando apis.net.pe (puede cambiarse por otro proveedor)
 */
async function consultarDNIReal(dni) {
  try {
    const response = await axios.get(`${config.reniec.apiUrl}?numero=${dni}`, {
      headers: {
        'Authorization': `Bearer ${config.reniec.apiKey}`,
      },
      timeout: 10000, // 10 segundos
    });

    if (!response.data) {
      throw new Error('Respuesta vacía de RENIEC');
    }

    // Formato de respuesta puede variar según proveedor
    // Ajustar según API específica
    const { nombres, apellidoPaterno, apellidoMaterno } = response.data;
    const nombreCompleto = `${nombres} ${apellidoPaterno} ${apellidoMaterno}`.trim();

    return {
      dni,
      nombreCompleto,
      source: 'reniec',
    };
  } catch (error) {
    if (error.response) {
      // Error de API (429, 500, etc)
      if (error.response.status === 429) {
        throw new Error('Límite de consultas RENIEC excedido. Intente más tarde.');
      }
      if (error.response.status === 404) {
        throw new Error('DNI no encontrado en RENIEC');
      }
      throw new Error(`Error al consultar RENIEC: ${error.response.status}`);
    }
    throw new Error('Error de conexión con RENIEC. Intente nuevamente.');
  }
}

/**
 * Limpia cache (útil para testing)
 */
export function clearCache() {
  cache.clear();
}

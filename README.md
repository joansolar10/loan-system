# Sistema de Gestión de Préstamos

Sistema web completo para la gestión de préstamos de pequeña/mediana empresa. Permite registrar clientes, gestionar préstamos con cronogramas de pago automáticos y generar declaraciones juradas cuando apliquen.

## Características Principales

- **Autenticación**: Login seguro solo para administrador con JWT y bcrypt
- **Gestión de Clientes**: Registro con integración RENIEC (DNI peruano de 8 dígitos)
- **Préstamos**: Cálculo automático de cronogramas con sistema francés (cuota fija)
- **Cronogramas**: Generación automática, descarga PDF y envío por email
- **Declaraciones Juradas**: Generación automática para montos > S/ 5,000 y > S/ 10,000
- **Dashboard**: Estadísticas y próximos pagos
- **Reportes**: Historial de préstamos y auditoría

## Stack Tecnológico

### Backend
- Node.js + Express
- PostgreSQL
- Prisma ORM
- JWT para autenticación
- Bcrypt para encriptación
- Puppeteer para generación de PDFs
- Nodemailer para envío de emails

### Frontend
- React 18
- React Router v6
- Tailwind CSS
- Axios
- Vite

## Requisitos Previos

- Node.js 18+
- PostgreSQL 15+
- npm o yarn
- Docker y Docker Compose (opcional, para despliegue)

## Instalación y Configuración

### Opción 1: Desarrollo Local

#### 1. Clonar el repositorio

```bash
git clone <repository-url>
cd loan-system
```

#### 2. Configurar Backend

```bash
cd backend

# Instalar dependencias
npm install

# Copiar archivo de configuración
cp .env.example .env

# Editar .env con tus configuraciones
# DATABASE_URL, JWT_SECRET, SMTP, etc.

# Ejecutar migraciones de base de datos
npx prisma migrate dev

# Generar Prisma Client
npx prisma generate

# Crear usuario admin inicial
npm run seed
```

#### 3. Configurar Frontend

```bash
cd ../frontend

# Instalar dependencias
npm install

# Copiar archivo de configuración
cp .env.example .env

# Editar .env si es necesario
# VITE_API_URL=http://localhost:3001/api
```

#### 4. Ejecutar en desarrollo

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

Acceder a: http://localhost:5173

### Opción 2: Docker Compose

```bash
# Construir y levantar todos los servicios
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener servicios
docker-compose down
```

Acceder a: http://localhost

## Credenciales Por Defecto

**Email**: admin@loansystem.com
**Password**: Admin123!

**IMPORTANTE**: Cambiar la contraseña después del primer login en producción.

## Configuración de Variables de Entorno

### Backend (.env)

```env
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/loan_system"

# JWT
JWT_SECRET="your-super-secret-key"
JWT_EXPIRES_IN="24h"

# RENIEC API
RENIEC_API_URL="https://api.apis.net.pe/v1/dni"
RENIEC_API_KEY="your-api-key"
RENIEC_USE_MOCK="true"  # true para modo prueba, false para API real

# SMTP Email
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
SMTP_FROM="Sistema de Préstamos <noreply@loansystem.com>"

# Umbrales para declaraciones juradas
THRESHOLD_DECLARACION_5000="5000"
THRESHOLD_DECLARACION_10000="10000"
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:3001/api
```

## Estructura del Proyecto

```
loan-system/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuración
│   │   ├── controllers/     # Controladores de rutas
│   │   ├── middleware/      # Middlewares (auth, validación)
│   │   ├── routes/          # Definición de rutas
│   │   ├── services/        # Lógica de negocio
│   │   ├── utils/           # Utilidades (calculadora, seed)
│   │   └── index.js         # Punto de entrada
│   ├── prisma/
│   │   └── schema.prisma    # Esquema de base de datos
│   ├── tests/               # Tests unitarios
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Componentes React
│   │   ├── pages/           # Páginas
│   │   ├── services/        # Servicios API
│   │   ├── contexts/        # Contextos (Auth)
│   │   ├── utils/           # Utilidades
│   │   ├── App.jsx          # Componente principal
│   │   └── main.jsx         # Punto de entrada
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Esquema de Base de Datos

### Tablas Principales

- **admins**: Usuarios administradores
- **clients**: Clientes (DNI, nombre, email, teléfono)
- **loans**: Préstamos (monto, tasa, plazo, estado)
- **installments**: Cuotas del cronograma
- **declarations**: Declaraciones juradas

## Uso del Sistema

### 1. Registrar Cliente

1. Ir a "Clientes" → "Nuevo Cliente"
2. Ingresar DNI (8 dígitos)
3. Hacer clic en "Buscar RENIEC" para autocompletar
4. Completar datos adicionales (email, teléfono - opcionales)
5. Guardar

### 2. Crear Préstamo

1. Ir a "Préstamos" → "Nuevo Préstamo"
2. Seleccionar cliente
3. Ingresar:
   - Monto (S/.)
   - Tasa anual (%)
   - Fecha de desembolso
   - Plazo en días (múltiplo de 30)
4. El sistema genera automáticamente:
   - Cronograma de pagos
   - Declaraciones juradas (si monto ≥ S/ 5,000 o S/ 10,000)
5. Guardar

### 3. Gestionar Cronograma

1. Ver detalles del préstamo
2. Opciones disponibles:
   - Descargar cronograma en PDF
   - Enviar por email al cliente
   - Marcar cuotas como pagadas
   - Descargar declaraciones juradas

## Cálculos del Sistema Francés

El sistema utiliza **sistema francés (cuota fija)** por defecto:

### Fórmulas

1. **Tasa por periodo**: `tasa_periodo = tasa_anual * (30/365)`
2. **Cuota fija**: `C = P * (i * (1+i)^n) / ((1+i)^n - 1)`
   - P = Principal (monto)
   - i = Tasa por periodo
   - n = Número de cuotas

### Ejemplo

Préstamo de S/ 2,000 a 12% anual, 90 días (3 cuotas):

- Tasa periodo: 12% * (30/365) = 0.9863%
- Cuota fija: ~S/ 673.33
- Total a pagar: ~S/ 2,020 (S/ 2,000 + S/ 20 intereses)

## Testing

### Tests Unitarios

```bash
cd backend
npm test
```

Los tests cubren:
- Cálculo de tasas
- Generación de cronogramas
- Validación de totales
- Casos edge (1 cuota, préstamos grandes)

## APIs

### Autenticación

```
POST /api/auth/login
POST /api/auth/me
```

### Clientes

```
POST /api/clients/search-dni
POST /api/clients
GET  /api/clients
GET  /api/clients/:id
PUT  /api/clients/:id
```

### Préstamos

```
POST /api/loans
GET  /api/loans
GET  /api/loans/:id
GET  /api/loans/:id/schedule
GET  /api/loans/:id/schedule/pdf
POST /api/loans/:id/schedule/email
POST /api/loans/:id/installments/:numero/pay
GET  /api/loans/:id/declarations
GET  /api/loans/:id/declarations/:declarationId/pdf
GET  /api/loans/dashboard/stats
```

## Integración con RENIEC

El sistema puede integrarse con API de RENIEC para validación de DNI:

### Modo Mock (Desarrollo)
- `RENIEC_USE_MOCK=true`
- Usa datos de prueba predefinidos

### Modo Real (Producción)
- `RENIEC_USE_MOCK=false`
- Configurar `RENIEC_API_URL` y `RENIEC_API_KEY`
- Proveedores sugeridos: apis.net.pe, apiperu.dev

## Seguridad

- Contraseñas hasheadas con bcrypt (salt rounds: 10)
- Autenticación JWT con tokens de corta duración
- Sanitización de inputs contra XSS
- Validación contra SQL injection (Prisma ORM)
- CORS configurado
- HTTPS obligatorio en producción

## Declaraciones Juradas

Se generan automáticamente cuando:

- Monto ≥ S/ 5,000 → Declaración tipo "ORIGEN_FONDOS_5000"
- Monto ≥ S/ 10,000 → Declaración tipo "ORIGEN_FONDOS_10000"

El PDF incluye:
- Datos del cliente
- Monto del préstamo
- Declaración de origen lícito de fondos
- Referencias a Ley N° 27765
- Espacio para firma

## Cambiar Sistema de Cálculo

Por defecto usa **sistema francés** (cuota fija). Para cambiar a interés simple:

1. Editar `/backend/src/controllers/loansController.js`
2. Importar: `import { generarCronogramaIntereSimple } from '../utils/loanCalculator.js';`
3. Reemplazar llamada en función `createLoan`:
   ```js
   const cronograma = generarCronogramaIntereSimple({ ... });
   ```

## Troubleshooting

### Error de conexión a PostgreSQL
- Verificar que PostgreSQL esté corriendo
- Revisar DATABASE_URL en .env
- Verificar permisos del usuario

### Puppeteer no genera PDFs
- En Docker: instalar chromium (ya incluido en Dockerfile)
- Localmente: `npm install puppeteer` descarga Chromium automáticamente

### Error SMTP
- Verificar credenciales en .env
- Para Gmail: usar "App Password" en lugar de contraseña normal
- Habilitar "Acceso de aplicaciones menos seguras" (si aplica)

## Producción

### Checklist de Despliegue

- [ ] Cambiar `JWT_SECRET` a valor único
- [ ] Cambiar contraseña del admin
- [ ] Configurar SMTP real
- [ ] Configurar RENIEC API real (si aplica)
- [ ] Habilitar HTTPS
- [ ] Configurar backups de PostgreSQL
- [ ] Revisar logs y monitoreo
- [ ] Establecer límites de rate limiting

### Variables de Entorno Críticas

```env
NODE_ENV=production
JWT_SECRET=<secret-único-largo-y-aleatorio>
DATABASE_URL=<postgresql-production-url>
RENIEC_USE_MOCK=false
```

## Soporte y Documentación

- **Documentación técnica**: Ver `/docs` (si existe)
- **Issues**: Reportar en el repositorio
- **Tests**: `npm test` en `/backend`

## Licencia

MIT

## Autor

Desarrollado para sistema de gestión de préstamos PyME.

---

**Versión**: 1.0.0
**Última actualización**: 2024

# Manual de Usuario - Sistema de Gestión de Préstamos

## Índice
1. [Inicio de Sesión](#inicio-de-sesión)
2. [Dashboard](#dashboard)
3. [Gestión de Clientes](#gestión-de-clientes)
4. [Gestión de Préstamos](#gestión-de-préstamos)
5. [Cronogramas de Pago](#cronogramas-de-pago)
6. [Declaraciones Juradas](#declaraciones-juradas)

---

## Inicio de Sesión

### Acceder al Sistema

1. Abrir navegador web e ir a la URL del sistema
2. Ingresar credenciales de administrador:
   - **Email**: admin@loansystem.com
   - **Contraseña**: Admin123!
3. Hacer clic en "Iniciar Sesión"

**Nota**: Cambiar la contraseña después del primer acceso.

---

## Dashboard

El dashboard muestra un resumen general del sistema:

### Estadísticas Principales

- **Total Préstamos**: Cantidad total de préstamos registrados
- **Préstamos Activos**: Préstamos en curso
- **Préstamos Pagados**: Préstamos completados
- **Total Clientes**: Clientes registrados en el sistema

### Próximos Pagos

Tabla con las cuotas pendientes de los próximos 30 días:
- Nombre del cliente
- DNI
- Número de cuota
- Fecha de vencimiento
- Monto a pagar

### Acciones Rápidas

Botones de acceso directo a:
- Registrar Nuevo Cliente
- Crear Nuevo Préstamo

---

## Gestión de Clientes

### Listar Clientes

1. Ir a **"Clientes"** en el menú principal
2. Ver lista de todos los clientes registrados
3. Usar barra de búsqueda para filtrar por DNI o nombre

### Registrar Nuevo Cliente

1. Hacer clic en **"+ Nuevo Cliente"**
2. Completar formulario:

#### Paso 1: Búsqueda por DNI (Automática)
   - Ingresar DNI de 8 dígitos
   - Hacer clic en **"Buscar RENIEC"**
   - El sistema autocompletará el nombre completo

#### Paso 2: Datos Adicionales
   - **Nombre Completo**: Autocompletado (editable si es necesario)
   - **Email**: Opcional
   - **Teléfono**: Opcional

3. Hacer clic en **"Guardar Cliente"**

**Notas**:
- El DNI debe ser único (8 dígitos)
- Si RENIEC no responde, puede ingresar el nombre manualmente
- Email y teléfono son opcionales pero recomendados para envío de cronogramas

### Ver Detalles de Cliente

1. En la lista de clientes, hacer clic en **"Ver Detalles"**
2. Ver información del cliente y sus préstamos

---

## Gestión de Préstamos

### Listar Préstamos

1. Ir a **"Préstamos"** en el menú principal
2. Ver lista de todos los préstamos
3. Información mostrada:
   - Cliente
   - Monto
   - Tasa anual
   - Número de cuotas
   - Fecha de desembolso
   - Estado (Activo/Pagado/Vencido)

### Crear Nuevo Préstamo

1. Hacer clic en **"+ Nuevo Préstamo"**
2. Completar formulario:

#### Datos Requeridos

- **Cliente**: Seleccionar de la lista desplegable
- **Monto del Préstamo**: En Soles (S/.) - mínimo S/ 100
- **Tasa Anual Nominal**: Porcentaje (ej: 12 para 12%)
- **Fecha de Desembolso**: Fecha en que se entrega el dinero
- **Plazo en Días**: Seleccionar múltiplo de 30 (30, 60, 90, etc.)
- **Número de Cuotas**: Se calcula automáticamente (plazo/30)

3. Revisar aviso de declaración jurada (si aplica)
4. Hacer clic en **"Crear Préstamo"**

**Sistema de Cálculo**:
- Se utiliza sistema francés (cuota fija)
- Primera cuota vence 30 días después del desembolso
- Cuotas mensuales de monto constante

**Declaraciones Juradas**:
- Monto ≥ S/ 5,000: Se genera declaración automáticamente
- Monto ≥ S/ 10,000: Se genera declaración adicional

---

## Cronogramas de Pago

### Ver Cronograma

1. Ir a **"Préstamos"**
2. Hacer clic en **"Ver Detalles"** del préstamo deseado
3. Ver tabla del cronograma con:
   - Número de cuota
   - Fecha de pago
   - Cuota total
   - Amortización (capital)
   - Interés
   - Saldo restante
   - Estado (Pagado/Pendiente)

### Descargar Cronograma en PDF

1. En la página de detalles del préstamo
2. Hacer clic en **"Descargar PDF"**
3. El PDF se descargará automáticamente

**El PDF incluye**:
- Información del cliente
- Datos del préstamo
- Tabla completa del cronograma
- Totales (amortización, intereses, total a pagar)

### Enviar Cronograma por Email

1. Asegurarse que el cliente tenga email registrado
2. En detalles del préstamo, hacer clic en **"Enviar Email"**
3. El cronograma se enviará al email del cliente

### Marcar Cuota como Pagada

1. En la tabla del cronograma, ubicar la cuota
2. Hacer clic en **"Marcar Pagada"**
3. Confirmar la acción
4. La cuota se marcará como pagada y cambiará a color verde

**Notas**:
- Solo cuotas pendientes pueden marcarse como pagadas
- Al pagar todas las cuotas, el préstamo cambia a estado "PAGADO"
- Fecha de pago real se registra automáticamente

---

## Declaraciones Juradas

### Cuándo se Generan

Las declaraciones juradas se generan automáticamente cuando:
- **Umbral S/ 5,000**: Préstamos de S/ 5,000 o más
- **Umbral S/ 10,000**: Préstamos de S/ 10,000 o más

### Descargar Declaración Jurada

1. Ir a detalles del préstamo
2. En la sección **"Declaraciones Juradas"** (aparece en amarillo)
3. Hacer clic en **"Descargar PDF"**

### Contenido de la Declaración

El documento PDF incluye:
- Datos del cliente (nombre, DNI, contacto)
- Monto del préstamo
- Declaración de origen lícito de fondos
- Referencias legales (Ley N° 27765)
- Espacio para firma

### Proceso de Firma

1. Imprimir declaración descargada
2. Cliente debe firmar en presencia de representante autorizado
3. Archivar documento firmado

---

## Preguntas Frecuentes

### ¿Puedo modificar un préstamo ya creado?

No. Una vez creado el préstamo y generado el cronograma, no se puede modificar. Esto garantiza la integridad de los registros y cumplimiento legal.

### ¿Puedo eliminar un cliente?

Sí, pero solo si no tiene préstamos asociados. Si tiene préstamos, primero debe gestionar esos préstamos.

### ¿Qué pasa si un pago es parcial?

El sistema registra la cuota como pagada. Para pagos parciales, se recomienda hacer nota manual del monto exacto recibido.

### ¿Cómo cambio mi contraseña?

Actualmente debe contactar al administrador del sistema. Funcionalidad de cambio de contraseña estará disponible en próximas versiones.

### ¿Puedo exportar reportes?

El sistema genera PDFs de cronogramas. Para reportes adicionales, puede usar las funciones de exportación del navegador o contactar al soporte técnico.

### ¿Qué pasa si RENIEC no funciona?

El sistema permite ingresar datos manualmente. Active el modo mock en configuración o ingrese el nombre completo manualmente.

### ¿Los emails se envían automáticamente?

No. Debe hacer clic en "Enviar Email" manualmente para cada cronograma. Esto le da control sobre cuándo enviar la información.

---

## Mejores Prácticas

### Registro de Clientes

- Siempre use la búsqueda RENIEC para validar DNI
- Complete email y teléfono para mejor comunicación
- Verifique datos antes de guardar

### Creación de Préstamos

- Revise cuidadosamente el monto y la tasa
- Confirme la fecha de desembolso correcta
- Descargue el cronograma inmediatamente después de crear

### Gestión de Pagos

- Marque cuotas como pagadas el mismo día del pago
- Mantenga registro físico de comprobantes
- Revise regularmente los próximos pagos en el dashboard

### Declaraciones Juradas

- Descargue inmediatamente al crear préstamo
- Obtenga firma antes de desembolsar
- Archive documentos firmados correctamente

---

## Soporte Técnico

Para asistencia técnica o reportar problemas:

- **Email**: Configurar según su organización
- **Issues**: Reportar en repositorio del proyecto

---

**Versión del Manual**: 1.0
**Última actualización**: 2024

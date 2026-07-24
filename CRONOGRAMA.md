# CRONOGRAMA DE PROYECTO — HUB-RUNT
## Servicio Integrador REST para Aplicaciones Web de Tránsitos (Migración SOAP → REST)

> **Condiciones:** 6 horas laborables/día · Lunes a Viernes · 1 desarrollador  
> **Inicio estimado:** Lunes 28 de julio de 2026  
> **Fin estimado:** Viernes 20 de febrero de 2027  
> **Total estimado:** ~840 horas · ~28 semanas · ~7 meses

---

## Contexto del Proyecto

Las aplicaciones web de los organismos de tránsito (OTs) actualmente consumen servicios **SOAP** a través de un integrador legado. El proyecto **HUB-RUNT** reemplaza ese integrador con una **API REST en .NET 10** que:

- Expone endpoints REST a los clientes (OTs), eliminando la dependencia SOAP.
- Firma cada solicitud hacia el RUNT con **certificado digital PKCS#7 dinámico por tránsito** (`{organismoTransito}-runt` en Azure Key Vault).
- Firma solicitudes de gestión de llave con **certificado RSA fijo del proveedor de software** (`proveedor-runt` en Azure Key Vault).
- Calcula el **HMAC-SHA256** usando la **llave simétrica asignada por el RUNT** (generada/validada vía `/parametrica/admin`, cacheada 24 h).
- Soporta **múltiples tránsitos simultáneamente** mediante el header `organismoTransito`.

### Flujo de seguridad implementado

```
OT (REST client)
    │  headers: organismoTransito, IpCliente
    ▼
HUB-RUNT
    ① Lee header organismoTransito  →  identifica el OT
    ② Obtiene cert. PKCS#7 del OT   →  Key Vault: "{organismoTransito}-runt"   (por cliente)
    ③ Firma el payload con PKCS#7   (certificado del tránsito)
    ④ Genera/valida llave simétrica →  RUNT /parametrica/admin                 (RSA proveedor)
       └── Cert. RSA fijo: "proveedor-runt"                                      (por empresa proveedora)
    ⑤ Calcula HMAC-SHA256 con la llave simétrica asignada por RUNT
    ⑥ Envía a RUNT: x-autoridad, x-rdwr-ip, X-Runt-Id-Proveedor, X-Runt-Firma
    ▼
RUNT (servicios REST)
```

---

## Resumen Ejecutivo de Fases

| Fase | Duración | Días Hábiles | Horas |
|---|---|---|---|
| **Fase 1 – Análisis** | 3.5 semanas | 17 días | 102 h |
| **Fase 2 – Diseño** | 2.5 semanas | 12 días | 72 h |
| **Fase 3 – Desarrollo** | 22 semanas | 110 días | 666 h |
| **TOTAL** | **28 semanas** | **139 días** | **840 h** |

---

## Estado actual del proyecto (baseline)

| Componente | Estado | Notas |
|---|---|---|
| Firma PKCS#7 dinámica por tránsito (`RuntFirmaService`) | ✅ Listo | Cert. dinámico desde Key Vault |
| Firma RSA del proveedor (`RuntFirmaService`) | ✅ Listo | Cert. fijo `proveedor-runt` |
| HMAC-SHA256 con llave simétrica | ✅ Listo | |
| Gestión llave simétrica con caché 24h (`GestionLlaveSimetricaService`) | ✅ Listo | Clave global, no por OT aún |
| Certificados desde Azure Key Vault + caché (`CertificadoKeyVaultService`) | ✅ Listo | |
| Headers de autenticación RUNT (`HeaderService`) | ✅ Listo | |
| Middleware: excepciones + captura de headers por request | ✅ Listo | |
| Command Factory (`RuntComunicationFactory<TIn,TReq,TResp>`) | ✅ Listo | Patrón establecido |
| HTTP client base (`BaseHttpService`) | ✅ Listo | |
| Dapper + UnitOfWork + conexión PostgreSQL | ✅ Listo | |
| Módulo Parametricas – `verificarEstado` | ✅ Listo | Primer módulo funcional |
| ~95 DTOs de dominio para operaciones RUNT | ✅ Listo | |
| **Módulo Consultas** (13 ops) | ⏳ Pendiente | DTOs listos |
| **Módulo Radicación** (8 ops) | ⏳ Pendiente | DTOs listos |
| **Módulo Trámites RNA** (27 trámites) | ⏳ Pendiente | DTOs listos |
| **Módulo Trámites RNC** (4 trámites) | ⏳ Pendiente | DTOs listos |
| **Módulo Trámites RNRYS** (6 trámites) | ⏳ Pendiente | DTOs listos |
| **Módulo Trámites RNMA** (3 trámites) | ⏳ Pendiente | DTOs listos |
| **Módulo Registro de Información** (19 ops) | ⏳ Pendiente | DTOs listos |
| **Módulo Bancos** (2 ops) | ⏳ Pendiente | DTOs listos |
| **Módulo Liquidación** (4 ops) | ⏳ Pendiente | DTOs listos |
| **Módulo Common / Biometría** (3 ops) | ⏳ Pendiente | DTOs listos |
| **Módulo Registro** (6 ops) | ⏳ Pendiente | DTOs listos |
| Llave simétrica per-organismo de tránsito | ⏳ Pendiente | Actualmente caché global |
| Base de datos: auditoría, logs, config por OT | ⏳ Pendiente | |
| Onboarding de certificados por tránsito (Key Vault) | ⏳ Pendiente | |
| Pruebas de migración con OTs reales | ⏳ Pendiente | |
| CI/CD y despliegue | ⏳ Pendiente | |

---

## FASE 1 – ANÁLISIS
**Duración:** 3.5 semanas | **Período:** 28 jul – 18 ago 2026 | **Total:** 102 h

### 1.A – Análisis de la situación actual (SOAP)

| # | Actividad | Días | Horas |
|---|---|---|---|
| 1.1 | Kick-off con el equipo de tránsitos y proveedores; levantamiento del alcance funcional | 2 | 12 h |
| 1.2 | **Inventario completo de servicios SOAP** actuales: WSDL, operaciones, mensajes, OTs consumidores | 3 | 18 h |
| 1.3 | **Mapeo SOAP → REST** operación a operación (trazabilidad de migración para cada OT) | 2 | 12 h |
| 1.4 | Análisis de impacto por organismo de tránsito: volumen de transacciones, versiones de cliente, cronograma de corte | 2 | 12 h |

### 1.B – Análisis de seguridad: certificados y llave simétrica

| # | Actividad | Días | Horas |
|---|---|---|---|
| 1.5 | Flujo de firma PKCS#7 **por tránsito**: certificado dinámico `{x-autoridad}-runt` en Key Vault | 1 | 6 h |
| 1.6 | Flujo de firma RSA **del proveedor de software**: certificado fijo `proveedor-runt`, uso en generación de llave | 1 | 6 h |
| 1.7 | Ciclo de vida de la **llave simétrica del RUNT**: generación, validación, caducidad 24 h, comportamiento multi-OT | 1 | 6 h |
| 1.8 | Inventario de certificados PFX requeridos por OT y proceso de carga a Azure Key Vault | 1 | 6 h |

### 1.C – Análisis técnico y cierre

| # | Actividad | Días | Horas |
|---|---|---|---|
| 1.9 | Definición del modelo de datos: tablas de auditoría, logs por OT, configuración multi-tránsito | 2 | 12 h |
| 1.10 | Estrategia de migración: corte gradual por OT vs. big bang, periodo de convivencia SOAP-REST | 1 | 6 h |
| 1.11 | Documentación del análisis, revisión con stakeholders y firma de aprobación | 1 | 6 h |
| | **TOTAL FASE 1** | **17** | **102 h** |

---

## FASE 2 – DISEÑO
**Duración:** 2.5 semanas | **Período:** 19 – 29 ago 2026 | **Total:** 72 h

### 2.A – Arquitectura y endpoints

| # | Actividad | Días | Horas |
|---|---|---|---|
| 2.1 | Diseño de la arquitectura de la solución (diagrama de capas, flujo end-to-end OT → HUB-RUNT → RUNT) | 2 | 12 h |
| 2.2 | Diseño de todos los endpoints REST por módulo (rutas, verbos, códigos HTTP, versionado de la API) | 2 | 12 h |

### 2.B – Seguridad: firma digital y llave simétrica

| # | Actividad | Días | Horas |
|---|---|---|---|
| 2.3 | Diseño del flujo de seguridad completo: PKCS#7 por OT + RSA proveedor + HMAC con llave simétrica | 1 | 6 h |
| 2.4 | Diseño del proceso de **onboarding de certificados por tránsito**: carga PFX a Key Vault, naming convention `{organismoTransito}-runt`, rotación | 1 | 6 h |
| 2.5 | Diseño de la gestión de llave simétrica **per-organismo de tránsito** (caché aislada por `organismoTransito`) | 1 | 6 h |

### 2.C – Migración y datos

| # | Actividad | Días | Horas |
|---|---|---|---|
| 2.6 | Diseño de la **estrategia de migración SOAP→REST**: plan de corte gradual por OT, rollback, smoke tests | 1 | 6 h |
| 2.7 | Diseño del esquema de base de datos: `organismos_transito`, `audit_log`, `transaction_log`, `parametros_configuracion` | 1 | 6 h |
| 2.8 | Diseño de contratos de la API pública (OpenAPI/Swagger, colección Postman de referencia) | 1 | 6 h |
| 2.9 | Revisión integral del diseño con el equipo técnico y aprobación | 2 | 12 h |
| | **TOTAL FASE 2** | **12** | **72 h** |

---

## FASE 3 – DESARROLLO
**Duración:** 22 semanas | **Período:** 1 sep 2026 – 20 feb 2027 | **Total:** 666 h

> **Esfuerzo por operación RUNT** (patrón `RuntComunicationFactory` ya establecido):
>
> | Artefacto | Horas |
> |---|---|
> | Command class (extiende `RuntComunicationFactory`) | 1.5 h |
> | Método en servicio de infraestructura | 1.0 h |
> | Servicio de aplicación + interfaz | 1.0 h |
> | Endpoint en controller | 0.5 h |
> | Pruebas unitarias (NSubstitute + FluentAssertions) | 1.5 h |
> | **Total por operación (1ª–3ª del módulo)** | **5.5 h** |
> | **Total por operación (4ª en adelante, patrón dominado)** | **3.5 h** |

---

### 3.0 – Setup, Infraestructura y Seguridad Base
**Período:** 1–12 sep 2026 | **2 semanas | 60 h**

| # | Actividad | Horas |
|---|---|---|
| 3.0.1 | Pipeline CI/CD GitHub Actions: build → test → publish → deploy (Dev / Staging / Prod) | 10 h |
| 3.0.2 | Docker multistage + docker-compose con PostgreSQL para desarrollo local | 6 h |
| 3.0.3 | Logging estructurado + correlation ID por request y por `organismoTransito` | 6 h |
| 3.0.4 | **Llave simétrica per-OT:** refactoring de `GestionLlaveSimetricaService` — caché aislada por `organismoTransito` (actualmente clave global) | 8 h |
| 3.0.5 | **Script de onboarding de certificados:** automatización para cargar PFX de cada OT en Azure Key Vault con naming `{organismoTransito}-runt` | 8 h |
| 3.0.6 | Registro completo en `Program.cs` de todos los módulos nuevos (repositorios, servicios, validators) | 4 h |
| 3.0.7 | `DapperRepository<T>`: métodos faltantes (paginación, filtros, queries parametrizados) | 6 h |
| 3.0.8 | Health checks (RUNT connectivity, Key Vault, PostgreSQL) | 6 h |
| 3.0.9 | Guía de onboarding para nuevos OTs: certificados, headers requeridos, migración desde SOAP | 6 h |
| | **TOTAL 3.0** | **60 h** |

---

### 3.1 – Módulo Consultas (13 operaciones)
**Período:** 15 sep – 3 oct 2026 | **3 semanas | 90 h**

> Estas operaciones reemplazan directamente las llamadas SOAP de consulta de los OTs.

| # | Operación RUNT | Horas |
|---|---|---|
| 3.1.1 | `verificarEstado` | 4.5 h |
| 3.1.2 | `consultaGarantiasFavorde` | 4.5 h |
| 3.1.3 | `consultarRegistroGarantiasPreRegistradas` | 4.5 h |
| 3.1.4 | `consultarLicenciaTransito` | 3.5 h |
| 3.1.5 | `consultarDatosPoliza` | 3.5 h |
| 3.1.6 | `consultarDatosConductor` | 3.5 h |
| 3.1.7 | `consultarDatosAutomotor` | 3.5 h |
| 3.1.8 | `consultarAutomotoresPorSerieMotorChasisVIN` | 3.5 h |
| 3.1.9 | `consultarDatosPersonaJuridica` | 3.5 h |
| 3.1.10 | `consultarDatosPersonaNatural` | 3.5 h |
| 3.1.11 | `consultarDatosCertificadoRegistroRemolques` | 3.5 h |
| 3.1.12 | `consultarDatosAseguradora` | 3.5 h |
| 3.1.13 | `consultarDatosRTM` | 3.5 h |
| | `ConsultasController` + Swagger + pruebas módulo | 10 h |
| | Verificación de equivalencias con el integrador SOAP legado | 6 h |
| | Buffer / ajuste de mapeo de respuestas RUNT | 20.5 h |
| | **TOTAL 3.1** | **90 h** |

---

### 3.2 – Módulo Radicación de Solicitudes (8 operaciones)
**Período:** 6–17 oct 2026 | **2 semanas | 54 h**

| # | Operación | Horas |
|---|---|---|
| 3.2.1 | `radicarSolicitud` | 5.5 h |
| 3.2.2 | `aprobarRevisionDocumental` | 5.5 h |
| 3.2.3 | `consultaResultadoSolicitud` | 3.5 h |
| 3.2.4 | `inscribirPersonaNatural` | 5.5 h |
| 3.2.5 | `inscribirPersonaJuridica` | 3.5 h |
| 3.2.6 | `modificarPersonaNatural` | 3.5 h |
| 3.2.7 | `modificarPersonaJuridica` | 3.5 h |
| 3.2.8 | `consultaResultadoTramiteCertificadoTradicion` | 3.5 h |
| | `RadicacionController` + Swagger + pruebas módulo + mapeo SOAP | 14 h |
| | **TOTAL 3.2** | **54 h** |

---

### 3.3 – Módulo Trámites RNA (Registro Nacional de Automotores) — 27 trámites
**Período:** 13 oct – 13 nov 2026 | **5 semanas | 120 h**

> Los primeros 3 trámites de cada categoría toman 5.5 h; los restantes ~3.5 h (patrón ya conocido).

| Semana | Trámites | Horas |
|---|---|---|
| S12 (13–17 oct) | MatriculaInicial, CambioColor, CambioMotor, CambioPlaca, CambioBlindaje, CambioServicio | 30 h |
| S13 (20–24 oct) | CancelacionMatricula, CertificadoTradicion, DuplicadoPlacas, ImportacionTemporal, ImportacionTemporalProrroga, InscripcionPrenda | 24 h |
| S14 (27–31 oct) | LevantamientoPrenda, MatriculaInicialVehiculoSeguridadEstado, ModificacionAcreedorPrendario, Preasignacion, PreasignacionManual, PreasignacionPlacaDiplomaticoSeguridadEstado | 24 h |
| S15 (3–7 nov) | RadicacionCuenta, RegrabacionVehiculo, Rematricula, Transformacion, Traslado, Traspaso | 24 h |
| S16 (10–14 nov) | TraspasoIndeterminado, TraspasoPropiedadSustitucionImportador, MatriculaReposicion + Controller `TramitesRnaController` + Swagger + pruebas | 18 h |
| | **TOTAL 3.3** | **120 h** |

---

### 3.4 – Módulo Trámites RNC (Registro Nacional de Conductores) — 4 trámites
**Período:** 17–21 nov 2026 | **1 semana | 24 h**

| # | Trámite | Horas |
|---|---|---|
| 3.4.1 | `expedicionLicenciaConduccion` | 5.5 h |
| 3.4.2 | `duplicadoLicenciaConduccion` | 3.5 h |
| 3.4.3 | `recategorizacionLicenciaConduccion` | 3.5 h |
| 3.4.4 | `refrendacionLicenciaConduccion` | 3.5 h |
| | Controller `TramitesRncController` + Swagger + pruebas | 8 h |
| | **TOTAL 3.4** | **24 h** |

---

### 3.5 – Módulo Trámites RNRYS (Registro Nacional de Remolques y Semirremolques) — 6 trámites
**Período:** 24–28 nov 2026 | **1 semana | 30 h**

| # | Trámite | Horas |
|---|---|---|
| 3.5.1 | `matriculaInicialRNRYS` | 5.5 h |
| 3.5.2 | `cancelacionMatriculaRNRYS` | 3.5 h |
| 3.5.3 | `rematriculaRNRYS` | 3.5 h |
| 3.5.4 | `regrabacionRNRYS` | 3.5 h |
| 3.5.5 | `transformacionRNRYS` | 3.5 h |
| 3.5.6 | `registroRemolqueImportacionTemporal` | 3.5 h |
| | Controller `TramitesRnrysController` + Swagger + pruebas | 7 h |
| | **TOTAL 3.5** | **30 h** |

---

### 3.6 – Módulo Trámites RNMA (Registro Nacional de Maquinaria Agrícola) — 3 trámites
**Período:** 1–5 dic 2026 | **1 semana | 18 h**

| # | Trámite | Horas |
|---|---|---|
| 3.6.1 | `matriculaInicialRNMA` | 5.5 h |
| 3.6.2 | `registroMaquinariaImportacionTemporal` | 3.5 h |
| 3.6.3 | `regrabacionRNMA` | 3.5 h |
| | Controller + pruebas + buffer cierre semana | 5.5 h |
| | **TOTAL 3.6** | **18 h** |

---

### 3.7 – Módulo Registro de Información (19 operaciones)
**Período:** 15 dic 2026 – 16 ene 2027 | **4 semanas | 96 h**

> Incluye comparendos, medidas cautelares, RTM, GNV, desintegración física, actas de importación y otros registros críticos en el flujo de los OTs.

| Semana | Operaciones | Horas |
|---|---|---|
| S24 (15–19 dic) | `registrarComparendo`, `modificarComparendo`, `registrarResolucion`, `registrarNovedadComparendoResolucion`, `registrarMedidaCautelar` | 24 h |
| S25 (22–26 dic) | `levantarMedidaCautelar`, `registrarLimitacionEnajenacion`, `registrarLevLimitacionEnajenacion`, `registrarDesintegracionFisica`, `registrarRevisionTecnicoMecanica (RTM)` | 24 h |
| S26 (5–9 ene) | `registrarCertificadoConversionGNV`, `registrarCertificadoBlindajeDesblindaje`, `registrarNumeroFthAutomotor`, `registrarSustratosEntregados`, `cargarInformacionBatch` | 24 h |
| S27 (12–16 ene) | `registrarActaImportacionDetalleVehiculo`, `registrarActaRemateAdjudicacion`, `solicitarCambioDocumentoDatosPersona`, `cambiarContrasenaUsuarioOID` + `RegistroInformacionController` + Swagger + pruebas + mapeo SOAP | 24 h |
| | **TOTAL 3.7** | **96 h** |

---

### 3.8 – Módulo Bancos (2 operaciones)
**Período:** 5–9 ene 2027 | **≈ 0.5 semana | 12 h**

| # | Operación | Horas |
|---|---|---|
| 3.8.1 | `consultarLiquidacionesBancos` | 4.5 h |
| 3.8.2 | `registrarPagoBancos` | 4.5 h |
| | Controller `BancosController` + pruebas | 3 h |
| | **TOTAL 3.8** | **12 h** |

---

### 3.9 – Módulo Liquidación (4 operaciones)
**Período:** 5–9 ene 2027 | **≈ 0.5 semana | 18 h**

| # | Operación | Horas |
|---|---|---|
| 3.9.1 | `registrarLiquidacion` | 5.5 h |
| 3.9.2 | `registrarLiquidacionProcesoTransversal` | 3.5 h |
| 3.9.3 | `liquidacionCuplAjusteTarifa` | 3.5 h |
| 3.9.4 | `consultarLiquidacionProcesoTransversal` | 2 h |
| | Controller + pruebas | 3.5 h |
| | **TOTAL 3.9** | **18 h** |

---

### 3.10 – Módulo Common / Biometría (3 operaciones)
**Período:** 12–16 ene 2027 | **≈ 0.5 semana | 12 h**

| # | Operación | Horas |
|---|---|---|
| 3.10.1 | `consultarParametroBiometrico` | 4.5 h |
| 3.10.2 | `consultarTokenValidacionBiometrica` | 3.5 h |
| 3.10.3 | `validacionCentralizada` | 2 h |
| | Controller + pruebas | 2 h |
| | **TOTAL 3.10** | **12 h** |

---

### 3.11 – Módulo Registro (Actas de importación y cambio de datos) — 6 operaciones
**Período:** 12–16 ene 2027 | **≈ 0.5 semana | 18 h**

| # | Operación | Horas |
|---|---|---|
| 3.11.1 | `informacionCertificadoRegistro` | 4.5 h |
| 3.11.2 | `informacionGeneralActaImportacion` | 3.5 h |
| 3.11.3 | `informacionGpsActaImportacion` | 2 h |
| 3.11.4 | `informacionVehiculoActaImportacion` | 2 h |
| 3.11.5 | `registrarActaImportacionDetalleVehiculo` | 3.5 h |
| 3.11.6 | `solicitarCambioDocumentoDatosPersona` | 2.5 h |
| | **TOTAL 3.11** | **18 h** |

---

### 3.12 – Base de Datos: Auditoría y Configuración Multi-Tránsito
**Período:** 2–6 feb 2027 | **1 semana | 30 h**

| # | Actividad | Horas |
|---|---|---|
| 3.12.1 | Tabla `organismos_transito`: id, nombre, código RUNT, estado activo, fecha onboarding | 4 h |
| 3.12.2 | Tabla `audit_log`: id_transaccion, organismo, operacion, request_hash, status, timestamp | 6 h |
| 3.12.3 | Tabla `transaction_log`: correlation_id, organismo, módulo, estado, mensaje_error, duración | 4 h |
| 3.12.4 | Tabla `parametros_configuracion`: configuración por organismo de tránsito | 4 h |
| 3.12.5 | Scripts SQL de inicialización y datos maestros | 4 h |
| 3.12.6 | Repositorios Dapper para las nuevas tablas + registro en DI | 8 h |
| | **TOTAL 3.12** | **30 h** |

---

### 3.13 – Pruebas de Integración y Migración
**Período:** 9–13 feb 2027 | **1 semana | 30 h**

| # | Actividad | Horas |
|---|---|---|
| 3.13.1 | Configuración del entorno de integración con RUNT DEV (certificados de prueba, llave simétrica DEV) | 4 h |
| 3.13.2 | Pruebas E2E: Módulos Consultas, Radicación y Trámites | 10 h |
| 3.13.3 | Pruebas E2E: Registro Información, Bancos, Liquidación, Common, Registro | 6 h |
| 3.13.4 | **Prueba multi-tránsito:** simular 3+ OTs simultáneos con certificados distintos, verificar aislamiento de llave simétrica por `organismoTransito` | 6 h |
| 3.13.5 | Prueba de rotación de certificados en Key Vault sin interrupción del servicio | 4 h |
| | **TOTAL 3.13** | **30 h** |

---

### 3.14 – Documentación, Plan de Migración y Cierre
**Período:** 16–20 feb 2027 | **1 semana | 30 h**

| # | Actividad | Horas |
|---|---|---|
| 3.14.1 | Documentación completa Swagger/OpenAPI: descripciones, ejemplos request/response por endpoint | 6 h |
| 3.14.2 | Colección Postman organizada por módulo para los OTs que migran desde SOAP | 4 h |
| 3.14.3 | **Guía de migración para OTs:** headers requeridos, tabla equivalencias SOAP → REST, ejemplos | 4 h |
| 3.14.4 | **Guía de onboarding de certificados:** cómo registrar PFX de un nuevo OT en Azure Key Vault | 4 h |
| 3.14.5 | Validación final del pipeline CI/CD (build, test coverage, deploy en Dev) | 4 h |
| 3.14.6 | UAT con al menos 2 organismos de tránsito piloto y corrección de hallazgos | 8 h |
| | **TOTAL 3.14** | **30 h** |

---

## Cronograma Semanal Consolidado

| Sem. | Período | Fase / Actividad | H/Sem. | Acum. |
|---|---|---|---|---|
| S1 | 28 jul – 1 ago | **Análisis 1.A:** Kick-off, inventario SOAP, levantamiento de requisitos | 30 h | 30 h |
| S2 | 4 – 8 ago | **Análisis 1.A+1.B:** Mapeo SOAP→REST, impacto por OT, flujo PKCS#7/RSA/llave simétrica | 30 h | 60 h |
| S3 | 11 – 15 ago | **Análisis 1.B+1.C:** Inventario certs OTs, modelo datos, estrategia migración | 30 h | 90 h |
| S3.5 | 18 ago (2d) | **Análisis:** Documentación y firma de aprobación | 12 h | 102 h |
| S4 | 18 – 22 ago | **Diseño 2.A+2.B:** Arquitectura, endpoints REST, flujo de seguridad, onboarding certificados | 30 h | 132 h |
| S5 | 25 – 29 ago | **Diseño 2.B+2.C:** Llave simétrica per-OT, migración SOAP, esquema BD, OpenAPI, aprobación | 30 h | 162 h |
| S5.5 | 1 sep (2d) | **Diseño** cierre + inicio Dev | 12 h | 174 h |
| S6 | 1 – 5 sep | **Dev 3.0:** CI/CD, Docker, logging, **refactoring llave simétrica per-OT** | 30 h | 204 h |
| S7 | 8 – 12 sep | **Dev 3.0:** Script onboarding certs, DI completo, DapperRepository, Health Checks, guía OT | 30 h | 234 h |
| S8 | 15 – 19 sep | **Dev 3.1:** Consultas – ops 1–3 (VerificarEstado, Garantías FavDe, RegistroGarantiasPre) | 30 h | 264 h |
| S9 | 22 – 26 sep | **Dev 3.1:** Consultas – ops 4–8 (LicenciaTransito, Poliza, Conductor, Automotor, VIN) | 30 h | 294 h |
| S10 | 29 sep – 3 oct | **Dev 3.1:** Consultas – ops 9–13 + Controller + Swagger + pruebas + mapeo SOAP | 30 h | 324 h |
| S11 | 6 – 10 oct | **Dev 3.2:** Radicación – ops 1–4 (Radicar, AprobarRevisión, ConsultaResultado, InscribirNatural) | 30 h | 354 h |
| S12 | 13 – 17 oct | **Dev 3.2:** Radicación – ops 5–8 + Controller + pruebas · **3.3 inicio:** MatriculaInicial, CambioColor | 30 h | 384 h |
| S13 | 20 – 24 oct | **Dev 3.3:** RNA – CambioMotor, CambioPlaca, CambioBlindaje, CambioServicio, CancelacionMatricula, CertificadoTradicion | 30 h | 414 h |
| S14 | 27 – 31 oct | **Dev 3.3:** RNA – DuplicadoPlacas, ImportTemporal, ImportTemporalProrroga, InscripcionPrenda, LevantamientoPrenda, MatriculaInicialVehSeg | 30 h | 444 h |
| S15 | 3 – 7 nov | **Dev 3.3:** RNA – ModificacionAcreedor, Preasignacion, PreasignManual, PreasignDiplomatico, RadicacionCuenta, Regrabacion | 30 h | 474 h |
| S16 | 10 – 14 nov | **Dev 3.3:** RNA – Rematricula, Transformacion, Traslado, Traspaso, TraspasoIndet, TraspasoPropSust, MatReposicion + Controller | 30 h | 504 h |
| S17 | 17 – 21 nov | **Dev 3.3 cierre** · **Dev 3.4:** RNC – 4 trámites + Controller + pruebas | 30 h | 534 h |
| S18 | 24 – 28 nov | **Dev 3.5:** RNRYS – 6 trámites + Controller + pruebas · **3.6 inicio** | 30 h | 564 h |
| S19 | 1 – 5 dic | **Dev 3.6:** RNMA – 3 trámites + Controller · **3.7 inicio:** Comparendos | 30 h | 594 h |
| S20 | 8 – 12 dic | **Dev 3.7:** RegInfo – Resolución, Novedad, MedidaCautelar, LevantarMedida, LimitacionEnajenacion | 30 h | 624 h |
| S21 | 15 – 19 dic | **Dev 3.7:** RegInfo – LevLimitacion, DesintegracionFisica, RTM, GNV, Blindaje | 30 h | 654 h |
| S22 | 22 – 26 dic | **Dev 3.7:** RegInfo – FTH, Sustratos, Batch, ActaImportacion, ActaRemate, CambioDoc, Contraseña + Controller | 30 h | 684 h |
| S23 | 5 – 9 ene | **Dev 3.8** Bancos (12 h) + **Dev 3.9** Liquidación (18 h) | 30 h | 714 h |
| S24 | 12 – 16 ene | **Dev 3.7 cierre** + **Dev 3.10** Common/Biometría (12 h) + **Dev 3.11** Registro (18 h) | 30 h | 744 h |
| S25 | 19 – 23 ene | **Dev 3.11 cierre** + buffer + inicio **Dev 3.12** BD | 18 h | 762 h |
| S26 | 26 – 30 ene | **Dev 3.12:** Base de datos completa (tablas, scripts, repositorios Dapper) | 30 h | 792 h |
| S27 | 2 – 6 feb | **Dev 3.12 cierre** + **Dev 3.13:** Pruebas E2E inicio | 30 h | 822 h |
| S28 | 9 – 13 feb | **Dev 3.13:** Pruebas multi-tránsito, rotación certs, ajustes finales | 30 h | 852 h |
| S28.5 | 16 – 20 feb | **Dev 3.14:** Swagger, guías migración + onboarding, CI/CD, UAT piloto | 30 h | **840 h** |

> *La semana S3.5 y S5.5 cubren los días adicionales de las fases de 3.5 y 2.5 semanas respectivamente. El total ajustado es 840 h.*

---

## Resumen de Horas por Módulo

| Módulo | Operaciones | Horas | % del total |
|---|---|---|---|
| **Análisis (Fase 1)** | — | 102 h | 12.1 % |
| **Diseño (Fase 2)** | — | 72 h | 8.6 % |
| Setup / Infra / Seguridad base | — | 60 h | 7.1 % |
| Módulo Consultas | 13 | 90 h | 10.7 % |
| Módulo Radicación | 8 | 54 h | 6.4 % |
| Módulo Trámites RNA | 27 | 120 h | 14.3 % |
| Módulo Trámites RNC | 4 | 24 h | 2.9 % |
| Módulo Trámites RNRYS | 6 | 30 h | 3.6 % |
| Módulo Trámites RNMA | 3 | 18 h | 2.1 % |
| Módulo Registro de Información | 19 | 96 h | 11.4 % |
| Módulo Bancos | 2 | 12 h | 1.4 % |
| Módulo Liquidación | 4 | 18 h | 2.1 % |
| Módulo Common / Biometría | 3 | 12 h | 1.4 % |
| Módulo Registro | 6 | 18 h | 2.1 % |
| Base de Datos (auditoría + config) | — | 30 h | 3.6 % |
| Pruebas integración + migración | — | 30 h | 3.6 % |
| Documentación + migración + cierre | — | 30 h | 3.6 % |
| **TOTAL** | **95 ops** | **840 h** | **100 %** |

---

## Factores críticos de riesgo y mitigación

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Demora en la obtención de certificados PFX de los OTs | Alto — bloquea pruebas por tránsito | Iniciar gestión de certificados en la Fase 1; usar cert. autofirmado para dev |
| Llave simétrica con comportamiento diferente por OT en el RUNT | Medio — puede romper el caché per-OT | Prototipo anticipado en 3.0.4 antes de desarrollar módulos |
| Entorno RUNT DEV sin disponibilidad para pruebas | Alto — bloquea integración E2E | Solicitar acceso en paralelo desde la Fase 1; usar mocks hasta tener acceso |
| Resistencia de OTs para migrar desde SOAP | Medio — retrasa el corte | Plan de migración gradual por OT con periodo de convivencia |
| Cambios en contratos SOAP del integrador legado antes del corte | Medio | Congelar inventario SOAP en la Fase 1 |

---

## Notas y Supuestos

1. **Escala:** Calculado para **1 desarrollador**. Con 2 desarrolladores en módulos paralelos independientes el plazo se reduce a ~18–20 semanas (~4.5 meses).
2. **DTOs ya disponibles:** Los ~95 DTOs del dominio están implementados, lo que elimina el esfuerzo de modelado por operación.
3. **Patrón `RuntComunicationFactory` probado:** El Command Factory es funcional con Parametricas, reduciendo el tiempo de las ops 4+ dentro de cada módulo a ~3.5 h.
4. **Certificados de prueba:** Para el ambiente Dev se pueden usar certificados autofirmados. Los certificados reales de producción de cada OT deben gestionarse con el equipo de infraestructura/seguridad.
5. **Días festivos Colombia 2026/2027:** Agosto 7, agosto 17, octubre 12, noviembre 2, noviembre 16, diciembre 8, diciembre 25, enero 1, enero 12. Ajustar las fechas de fin de cada semana según corresponda.
6. **No incluye:** Reuniones periódicas de seguimiento, vacaciones, ni tiempo de revisión de código por pares.

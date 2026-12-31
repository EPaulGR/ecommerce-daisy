# Roadmap y próximos pasos

## Fase 0 — Levantamiento (ahora)

1. Videollamada con Deysi y su familia.
2. Solicitar muestra del inventario (Excel + XML).
3. Analizar estructura de los archivos y calidad de datos.
4. Determinar cantidad de fotografías necesarias.
5. Confirmar alcance y tiempos de entrega.
6. Presentar presupuesto definitivo para aprobación.

## Fase 1 — Fundación

- [x] Monorepo: Angular + NestJS + PostgreSQL (Docker)
- [x] `npm run dev` desde la raíz levanta API + web
- [x] Esquema BD inicial (10 tablas; ver `esquema-bd.md`) — pendiente validar contra Excel/XML real del cliente
- [ ] Autenticación JWT + roles (admin / editor / solo lectura)
- [ ] Diseño UI/UX definitivo (identidad EPaulGR: fondo blanco, acentos azules, interlineado compacto) — base visual aplicada

## Fase 2 — Catálogo público

- [x] Listado, detalle de producto y buscador (nombre, código, número de parte)
- [x] Filtros por categoría y marca
- [ ] Filtro por fabricante (entidades listas, falta exponer en UI)
- [ ] Compatibilidades vehículo/motor (tablas listas, falta UI y carga)
- [x] Contacto por WhatsApp (detalle de producto y página de contacto)
- [ ] SEO inicial (meta por ruta, datos estructurados)

## Fase 3 — Panel administrativo

- [x] CRUD de productos, categorías y marcas (API REST; falta UI de admin)
- [ ] Login y guard de rutas en el frontend
- [ ] Pantallas de administración (formularios, listados con edición en línea)
- [ ] Gestión de imágenes (subida, optimización, imagen principal)
- [x] Precios y existencias editables (API con flags de publicación)
- [ ] Usuarios y permisos (UI)

## Fase 4 — Importación / exportación

- [ ] Importación Excel con validación y reporte de errores
- [ ] Exportación Excel
- [ ] Procesamiento XML + historial de importaciones

## Fase 5 — Cierre

- [ ] Pruebas y validaciones
- [ ] Migración inicial del inventario
- [ ] Despliegue en VPS (HTTPS) y capacitación

## Resumen de avance

| Fase | Estado |
|---|---|
| 0 — Levantamiento | 🟡 Esperando respuesta del cliente (15 pendientes) |
| 1 — Fundación | 🟢 3/5 — falta auth y diseño final |
| 2 — Catálogo público | 🟢 4/6 — falta compatibilidades y SEO |
| 3 — Panel administrativo | 🟡 2/6 — API lista, falta UI |
| 4 — Importación/Exportación | 🔴 0/3 |
| 5 — Cierre | 🔴 0/3 |
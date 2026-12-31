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
- [x] Esquema BD inicial (11 tablas; ver `esquema-bd.md`) — pendiente validar contra Excel/XML real del cliente
- [x] Autenticación JWT + roles (admin / editor / viewer) con seed de usuario admin
- [ ] Diseño UI/UX definitivo (identidad EPaulGR: fondo blanco, acentos azules, interlineado compacto) — base visual aplicada

## Fase 2 — Catálogo público

- [x] Listado, detalle de producto y buscador (nombre, código, número de parte)
- [x] Filtros por categoría y marca
- [ ] Filtro por fabricante (entidades listas, falta exponer en UI)
- [ ] Compatibilidades vehículo/motor (tablas listas, falta UI y carga)
- [x] Contacto por WhatsApp (detalle de producto y página de contacto)
- [x] SEO inicial (meta tags, título/descripción por ruta, imágenes con alt)

## Fase 3 — Panel administrativo

- [x] CRUD de productos, categorías y marcas (API REST + UI admin)
- [x] Login y guard de rutas en el frontend (`/login`, `/admin`)
- [x] Pantallas de administración (productos con modal, categorías, marcas)
- [x] Gestión de imágenes (subida multipart, imagen principal, eliminar; servidas en `/uploads`)
- [x] Precios y existencias editables (API con flags de publicación + UI)
- [ ] Usuarios y permisos (UI) — entidades y roles listos en API

## Fase 4 — Importación / exportación

- [x] Importación Excel con validación y reporte de errores (columnas: sku, nombre, numero de parte, marca, categoria, precio, existencias)
- [x] Exportación Excel (inventario completo)
- [x] Procesamiento XML + historial de importaciones (`import_jobs`)
- [ ] Ajustar mapeo de columnas/campos con la muestra real del cliente

## Fase 5 — Cierre

- [ ] Pruebas y validaciones
- [ ] Migración inicial del inventario
- [ ] Despliegue en VPS (HTTPS) y capacitación

## Resumen de avance

| Fase | Estado |
|---|---|
| 0 — Levantamiento | 🟡 Esperando respuesta del cliente (15 pendientes) |
| 1 — Fundación | 🟢 4/5 — falta diseño final |
| 2 — Catálogo público | 🟢 5/6 — falta compatibilidades en UI |
| 3 — Panel administrativo | 🟢 5/6 — falta UI de usuarios |
| 4 — Importación/Exportación | 🟢 3/4 — falta ajustar al formato real del cliente |
| 5 — Cierre | 🔴 0/3 — pendiente servidor y dominio |
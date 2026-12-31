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
- [ ] Diseño de BD definitivo (ver `esquema-bd.md`)
- [ ] Autenticación JWT + roles (admin / editor / solo lectura)
- [ ] Diseño UI/UX (identidad EPaulGR: fondo blanco, acentos azules, interlineado compacto)

## Fase 2 — Catálogo público

- [ ] Listado, detalle de producto y buscador (nombre, código, número de parte)
- [ ] Filtros por categoría, marca y fabricante
- [ ] Compatibilidades vehículo/motor
- [ ] Contacto por WhatsApp y SEO inicial

## Fase 3 — Panel administrativo

- [ ] CRUD de productos, categorías y marcas
- [ ] Gestión de imágenes
- [ ] Precios y existencias

## Fase 4 — Importación / exportación

- [ ] Importación Excel con validación y reporte de errores
- [ ] Exportación Excel
- [ ] Procesamiento XML + historial de importaciones

## Fase 5 — Cierre

- [ ] Pruebas y validaciones
- [ ] Migración inicial del inventario
- [ ] Despliegue en VPS (HTTPS) y capacitación
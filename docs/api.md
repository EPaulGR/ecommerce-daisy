# API REST — especificación inicial

Base: `http://localhost:3000/api/v1` (desarrollo). Autenticación: Bearer JWT
en rutas `/admin/*`.

## Público

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/products` | Listado paginado: `?q=`, `?category=`, `?brand=`, `?page=`, `?limit=` |
| GET | `/products/:slugOId` | Detalle con imágenes y compatibilidades |
| GET | `/categories` | Árbol de categorías |
| GET | `/brands` | Marcas |
| GET | `/vehicles` / `/engines` | Catálogos de compatibilidad |

## Administración (JWT)

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/login` | Iniciar sesión |
| GET/POST/PUT/DELETE | `/admin/products` | CRUD de productos |
| GET/POST/PUT/DELETE | `/admin/categories` | Categorías |
| GET/POST/PUT/DELETE | `/admin/brands` | Marcas |
| POST | `/admin/imports/excel` | Importar Excel (multipart) |
| POST | `/admin/imports/xml` | Procesar XML (multipart) |
| GET | `/admin/imports` | Historial de importaciones |
| GET | `/admin/imports/:id` | Detalle y errores |
| GET | `/admin/export/excel` | Exportar inventario |
| POST | `/admin/products/:id/images` | Subir fotografía |

## Reglas

- Respuestas paginadas: `{ data, page, limit, total }`.
- Errores: `{ message, errors? }` con códigos HTTP estándar (400/401/403/404/422).
- La importación devuelve el `import_job` creado con conteos y errores por fila;
  nunca sobrescribe un producto sin registrar el cambio.
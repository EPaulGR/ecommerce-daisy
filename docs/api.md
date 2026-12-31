# API REST — especificación inicial

Base: `http://localhost:3000/api/v1` (desarrollo). Autenticación: Bearer JWT
en rutas de escritura e importaciones. Login: `POST /auth/login`
(usuario sembrado: `admin@daisy.local` / `admin123`, configurable por env).

## Público (GET sin token)

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/products` | Listado paginado: `?q=`, `?categoryId=`, `?brandId=`, `?page=`, `?limit=` |
| GET | `/products/:id` | Detalle con relaciones (marca, categoría, vehículos, motores) |
| GET | `/products/:id/images` | Imágenes del producto |
| GET | `/categories` | Categorías |
| GET | `/brands` | Marcas |

## Autenticación

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/login` | Devuelve `{ accessToken }` (JWT, 8 h) |
| GET | `/auth/me` | Usuario actual (requiere token) |

## Escritura (JWT; admin/editor)

| Método | Ruta | Descripción |
|---|---|---|
| POST/PUT/DELETE | `/products`, `/categories`, `/brands` | CRUD |
| POST | `/products/:id/images` | Subir fotografía (multipart, máx 5 MB) |
| POST | `/images/:id/primary` | Marcar imagen principal |
| DELETE | `/images/:id` | Eliminar imagen |

## Importación / exportación (JWT; admin/editor)

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/imports/excel` | Importar Excel (multipart; columnas: sku, nombre, numero de parte, marca, categoria, precio, existencias) |
| POST | `/imports/xml` | Procesar XML (elementos `<producto>`) |
| GET | `/imports` | Historial de importaciones |
| GET | `/imports/:id` | Detalle y errores |
| GET | `/export/excel` | Exportar inventario completo |

## Reglas

- Respuestas paginadas: `{ data, page, limit, total }`.
- Errores: `{ message }` con códigos HTTP estándar (400/401/403/404).
- La importación devuelve el `import_job` creado con conteos y errores por fila.
- Imágenes servidas estáticamente en `/uploads/products/`.
# Arquitectura propuesta

```
Cliente ──► Angular (SPA) ──REST/JSON──► NestJS API ──► PostgreSQL
                                                    └──► Archivos: Excel / XML
                                                    └──► Almacenamiento de imágenes
```

## Flujo de información del inventario

```
Aspel SAE (fuente del cliente)
        │  exportación Excel / XML (sin integración directa)
        ▼
Panel administrativo ──► validación ──► PostgreSQL (base independiente)
        │                                 │
        └── historial de importaciones    ▼
                                   Catálogo público
```

- La plataforma **no** se conecta a Aspel SAE.
- El cliente sube archivos desde el panel; el sistema valida, detecta errores
  y registra cada importación en el historial.
- Frecuencia configurable: diaria, semanal o mensual (o delegada al
  desarrollador, servicio opcional).

## Decisiones iniciales

- **API REST + JSON** entre frontend y backend; autenticación con JWT y roles.
- **PostgreSQL** como única fuente de verdad del catálogo (precios y existencias
  editables desde el panel).
- **Imágenes** servidas desde almacenamiento local inicial (carpeta del API);
  migrar a almacenamiento externo cuando se defina el VPS.
- **SEO inicial**: títulos/meta por ruta, datos estructurados básicos; el SSR
  queda como mejora posterior si el cliente lo requiere.
- **Despliegue**: VPS con Docker Compose, HTTPS (Let's Encrypt), respaldos
  periódicos de PostgreSQL.

## Seguridad

- HTTPS en producción, contraseñas con hash (bcrypt/argon2).
- Roles: `admin` (usuarios y permisos), `editor` (catálogo e importaciones),
  `viewer` (solo lectura).
- Validación de archivos subidos (tipo, tamaño, estructura) antes de procesar.
- Variables de entorno fuera del repositorio (`.env`, ver `.env.example`).
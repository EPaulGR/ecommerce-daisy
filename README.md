# Catálogo digital de refacciones — Daisy

Plataforma web para digitalizar el catálogo de refacciones de una empresa de
tractocamiones y tractores en Oaxaca: catálogo público + panel administrativo,
con base de datos independiente de Aspel SAE.

- **Desarrollador / marca:** Erick Paul García Ramírez — EPaulGR — [epaulgr.com](https://epaulgr.com)
- **Cliente:** empresa de refacciones en Oaxaca (nombre comercial pendiente de confirmar)
- **Moneda:** MXN
- **Estado:** 🟡 Fase de levantamiento — alcance y presupuesto preliminares, sin compromiso de precio cerrado hasta revisar el inventario real.

## Stack

| Componente | Tecnología |
|---|---|
| Frontend | Angular + Tailwind CSS |
| Backend | NestJS (API REST) |
| Base de datos | PostgreSQL |
| Intercambio | Excel y XML |
| Seguridad | HTTPS, autenticación y roles |
| Infraestructura | VPS + Docker |
| Control de versiones | Git |

## Estructura

```
apps/
  web/            # Angular — catálogo público y panel administrativo
  api/            # NestJS — API REST
docs/
  resumen-proyecto.md   # Resumen completo y presupuesto
  arquitectura.md       # Arquitectura y flujo de información
  esquema-bd.md         # Diseño de base de datos (propuesta)
  api.md                # Especificación inicial de la API
  pendientes-cliente.md # Checklist de información pendiente (0/15)
  roadmap.md            # Fases y próximos pasos
docker-compose.yml      # PostgreSQL local
```

## Inicio rápido (desarrollo local)

Requisitos: Node.js ≥ 20, npm, Docker.

```bash
# 1. Dependencias (raíz + apps)
npm install
cd apps/api && npm install && cd ../web && npm install && cd ../..
cd apps/api && cp .env.example .env && cd ../..   # ajustar credenciales si aplica

# 2. Base de datos local
npm run db:up            # docker compose up -d (puerto 5433)

# 3. Frontend + backend con un solo comando
npm run dev              # API: http://localhost:3000/api/v1 · WEB: http://localhost:4200
```

Comandos útiles desde la raíz:

| Comando | Descripción |
|---|---|
| `npm run dev` | API (watch) + frontend en paralelo |
| `npm run dev:api` | Solo backend |
| `npm run dev:web` | Solo frontend |
| `npm run build` | Build de producción de ambas apps |
| `npm run db:up` / `db:down` | Levantar/bajar PostgreSQL |

## Alcance actual (fuera de alcance por ahora)

- ❌ Carrito de compras
- ❌ Pagos en línea
- ❌ Facturación electrónica
- ❌ Integración directa con Aspel SAE

## Documentación

Empieza por [docs/resumen-proyecto.md](docs/resumen-proyecto.md) y
[docs/pendientes-cliente.md](docs/pendientes-cliente.md).
# Diseño de base de datos (propuesta)

PostgreSQL. Nombres en minúsculas; `created_at` / `updated_at` en todas las
tablas. Los campos de precio/existencia se marcan como `public_visible` hasta
confirmar con el cliente si se publican.

```sql
-- Roles y usuarios
CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(30) UNIQUE NOT NULL  -- admin | editor | viewer
);

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(160) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  role_id INT NOT NULL REFERENCES roles(id),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Catálogo
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  slug VARCHAR(140) NOT NULL UNIQUE,
  parent_id INT REFERENCES categories(id),
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE brands (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  slug VARCHAR(140) NOT NULL UNIQUE
);

CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  sku VARCHAR(80) UNIQUE,               -- código interno
  part_number VARCHAR(120),              -- número de parte del fabricante
  name VARCHAR(200) NOT NULL,
  description TEXT,
  brand_id INT REFERENCES brands(id),
  category_id INT REFERENCES categories(id),
  price NUMERIC(12,2),
  stock INT NOT NULL DEFAULT 0,
  price_public BOOLEAN NOT NULL DEFAULT FALSE,
  stock_public BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  search_vector TSVECTOR,                -- buscador full-text
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE product_images (
  id SERIAL PRIMARY KEY,
  product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url VARCHAR(500) NOT NULL,
  alt_text VARCHAR(200),
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0
);

-- Compatibilidad: vehículo / motor
CREATE TABLE vehicles (
  id SERIAL PRIMARY KEY,
  make VARCHAR(80) NOT NULL,             -- ej. Freightliner, Kenworth
  model VARCHAR(80) NOT NULL,
  year_from INT, year_to INT
);

CREATE TABLE engines (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,            -- ej. Cummins ISX 15
  displacement VARCHAR(40)
);

CREATE TABLE product_vehicles (
  product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  vehicle_id INT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  PRIMARY KEY (product_id, vehicle_id)
);

CREATE TABLE product_engines (
  product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  engine_id INT NOT NULL REFERENCES engines(id) ON DELETE CASCADE,
  PRIMARY KEY (product_id, engine_id)
);

-- Importaciones (Excel / XML)
CREATE TABLE import_jobs (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  source_type VARCHAR(10) NOT NULL,      -- excel | xml
  file_name VARCHAR(255) NOT NULL,
  status VARCHAR(20) NOT NULL,           -- processing | completed | completed_with_errors | failed
  total_rows INT NOT NULL DEFAULT 0,
  inserted_rows INT NOT NULL DEFAULT 0,
  updated_rows INT NOT NULL DEFAULT 0,
  error_rows INT NOT NULL DEFAULT 0,
  errors JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ
);
```

## Pendiente de definir con la muestra real

- Mapeo de columnas del Excel/XML a estos campos (plantilla de importación).
- Si `sku` y `part_number` son ambos obligatorios o uno solo.
- Unidad de existencias y manejo de precios con descuento/IVA.
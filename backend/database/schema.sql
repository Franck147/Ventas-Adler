-- =============================================
-- ESQUEMA DE BASE DE DATOS
-- Sistema de Ventas e Inventario
-- Supabase (PostgreSQL)
-- =============================================
-- Ejecutar en: Supabase Dashboard → SQL Editor
-- Ejecutar en orden: schema.sql → seed.sql → admin.sql
-- =============================================

-- Extensión para UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- =============================================
-- 1. ROLES DEL SISTEMA
-- =============================================
CREATE TABLE IF NOT EXISTS public.roles (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre      VARCHAR(50) NOT NULL UNIQUE,
  descripcion TEXT,
  activo      BOOLEAN     NOT NULL DEFAULT TRUE,
  creado_en   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- 2. PERMISOS POR ROL
-- =============================================
CREATE TABLE IF NOT EXISTS public.permisos_roles (
  id        UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  rol_id    UUID        NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permiso   VARCHAR(100) NOT NULL,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(rol_id, permiso)
);

-- =============================================
-- 3. PERFILES DE USUARIO
-- Vinculada a auth.users de Supabase.
-- Se crea automáticamente con el trigger de abajo.
-- =============================================
CREATE TABLE IF NOT EXISTS public.perfiles (
  id             UUID         PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre         VARCHAR(100) NOT NULL,
  correo         VARCHAR(255) NOT NULL UNIQUE,
  telefono       VARCHAR(20),
  rol_id         UUID         REFERENCES public.roles(id) ON DELETE SET NULL,
  tipo           VARCHAR(20)  NOT NULL DEFAULT 'usuario'
                              CHECK (tipo IN ('usuario', 'cliente')),
  activo         BOOLEAN      NOT NULL DEFAULT TRUE,
  creado_en      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- =============================================
-- 4. CATEGORÍAS DE PRODUCTOS
-- =============================================
CREATE TABLE IF NOT EXISTS public.categorias (
  id             UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre         VARCHAR(100) NOT NULL UNIQUE,
  descripcion    TEXT,
  activo         BOOLEAN      NOT NULL DEFAULT TRUE,
  creado_en      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- =============================================
-- 5. PRODUCTOS
-- =============================================
CREATE TABLE IF NOT EXISTS public.productos (
  id             UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
  codigo         VARCHAR(50)   NOT NULL UNIQUE,
  nombre         VARCHAR(200)  NOT NULL,
  descripcion    TEXT,
  categoria_id   UUID          REFERENCES public.categorias(id) ON DELETE SET NULL,
  precio_compra  NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (precio_compra >= 0),
  precio_venta   NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (precio_venta >= 0),
  stock          INTEGER       NOT NULL DEFAULT 0 CHECK (stock >= 0),
  stock_minimo   INTEGER       NOT NULL DEFAULT 5 CHECK (stock_minimo >= 0),
  unidad_medida  VARCHAR(30)   NOT NULL DEFAULT 'unidad',
  activo         BOOLEAN       NOT NULL DEFAULT TRUE,
  creado_en      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- =============================================
-- 6. KARDEX (Movimientos de inventario)
-- =============================================
CREATE TABLE IF NOT EXISTS public.kardex (
  id               UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
  producto_id      UUID          NOT NULL REFERENCES public.productos(id),
  tipo_movimiento  VARCHAR(10)   NOT NULL CHECK (tipo_movimiento IN ('entrada', 'salida', 'ajuste')),
  cantidad         INTEGER       NOT NULL CHECK (cantidad > 0),
  precio_unitario  NUMERIC(10,2) NOT NULL DEFAULT 0,
  stock_anterior   INTEGER       NOT NULL DEFAULT 0,
  stock_posterior  INTEGER       NOT NULL DEFAULT 0,
  referencia_id    UUID,
  tipo_referencia  VARCHAR(20),
  observacion      TEXT,
  usuario_id       UUID          REFERENCES auth.users(id) ON DELETE SET NULL,
  creado_en        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- =============================================
-- 7. PROVEEDORES
-- =============================================
CREATE TABLE IF NOT EXISTS public.proveedores (
  id             UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre         VARCHAR(200) NOT NULL,
  ruc            VARCHAR(11)  UNIQUE,
  contacto       VARCHAR(100),
  telefono       VARCHAR(20),
  correo         VARCHAR(255),
  direccion      TEXT,
  notas          TEXT,
  activo         BOOLEAN      NOT NULL DEFAULT TRUE,
  creado_en      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- =============================================
-- 8. COMPRAS (Cabecera)
-- =============================================
CREATE TABLE IF NOT EXISTS public.compras (
  id                        UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
  numero                    VARCHAR(30)   UNIQUE,
  proveedor_id              UUID          REFERENCES public.proveedores(id) ON DELETE SET NULL,
  numero_factura_proveedor  VARCHAR(50),
  subtotal                  NUMERIC(10,2) NOT NULL DEFAULT 0,
  igv                       NUMERIC(10,2) NOT NULL DEFAULT 0,
  total                     NUMERIC(10,2) NOT NULL DEFAULT 0,
  estado                    VARCHAR(20)   NOT NULL DEFAULT 'completada'
                            CHECK (estado IN ('completada', 'pendiente', 'anulada')),
  observacion               TEXT,
  usuario_id                UUID          REFERENCES auth.users(id) ON DELETE SET NULL,
  creado_en                 TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  actualizado_en            TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- =============================================
-- 9. DETALLES DE COMPRA (Ítems)
-- =============================================
CREATE TABLE IF NOT EXISTS public.detalles_compra (
  id              UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
  compra_id       UUID          NOT NULL REFERENCES public.compras(id) ON DELETE CASCADE,
  producto_id     UUID          NOT NULL REFERENCES public.productos(id),
  cantidad        INTEGER       NOT NULL CHECK (cantidad > 0),
  precio_unitario NUMERIC(10,2) NOT NULL,
  subtotal        NUMERIC(10,2) GENERATED ALWAYS AS (cantidad * precio_unitario) STORED,
  creado_en       TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- =============================================
-- 10. VENTAS (Cabecera)
-- =============================================
CREATE TABLE IF NOT EXISTS public.ventas (
  id             UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
  numero         VARCHAR(30)   UNIQUE,
  cliente_id     UUID          REFERENCES public.perfiles(id) ON DELETE SET NULL,
  subtotal       NUMERIC(10,2) NOT NULL DEFAULT 0,
  descuento      NUMERIC(10,2) NOT NULL DEFAULT 0,
  igv            NUMERIC(10,2) NOT NULL DEFAULT 0,
  total          NUMERIC(10,2) NOT NULL DEFAULT 0,
  tipo_pago      VARCHAR(20)   NOT NULL DEFAULT 'efectivo'
                 CHECK (tipo_pago IN ('efectivo', 'tarjeta', 'transferencia')),
  estado         VARCHAR(20)   NOT NULL DEFAULT 'completada'
                 CHECK (estado IN ('completada', 'anulada')),
  usuario_id     UUID          REFERENCES auth.users(id) ON DELETE SET NULL,
  creado_en      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- =============================================
-- 11. DETALLES DE VENTA (Ítems)
-- =============================================
CREATE TABLE IF NOT EXISTS public.detalles_venta (
  id              UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
  venta_id        UUID          NOT NULL REFERENCES public.ventas(id) ON DELETE CASCADE,
  producto_id     UUID          NOT NULL REFERENCES public.productos(id),
  cantidad        INTEGER       NOT NULL CHECK (cantidad > 0),
  precio_unitario NUMERIC(10,2) NOT NULL,
  subtotal        NUMERIC(10,2) GENERATED ALWAYS AS (cantidad * precio_unitario) STORED,
  creado_en       TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);


-- =============================================
-- ÍNDICES para mejorar el rendimiento
-- =============================================
CREATE INDEX IF NOT EXISTS idx_productos_categoria   ON public.productos(categoria_id);
CREATE INDEX IF NOT EXISTS idx_productos_activo       ON public.productos(activo);
CREATE INDEX IF NOT EXISTS idx_kardex_producto        ON public.kardex(producto_id);
CREATE INDEX IF NOT EXISTS idx_kardex_tipo            ON public.kardex(tipo_movimiento);
CREATE INDEX IF NOT EXISTS idx_kardex_fecha           ON public.kardex(creado_en DESC);
CREATE INDEX IF NOT EXISTS idx_compras_proveedor      ON public.compras(proveedor_id);
CREATE INDEX IF NOT EXISTS idx_compras_fecha          ON public.compras(creado_en DESC);
CREATE INDEX IF NOT EXISTS idx_ventas_cliente         ON public.ventas(cliente_id);
CREATE INDEX IF NOT EXISTS idx_ventas_fecha           ON public.ventas(creado_en DESC);
CREATE INDEX IF NOT EXISTS idx_detalles_venta_venta   ON public.detalles_venta(venta_id);
CREATE INDEX IF NOT EXISTS idx_detalles_compra_compra ON public.detalles_compra(compra_id);


-- =============================================
-- FUNCIONES Y TRIGGERS
-- =============================================

-- Función: actualizar campo updated_at automáticamente
CREATE OR REPLACE FUNCTION public.fn_actualizar_timestamp()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.actualizado_en = NOW();
  RETURN NEW;
END;
$$;

-- Aplicar trigger de timestamp a todas las tablas
CREATE TRIGGER trg_roles_timestamp
  BEFORE UPDATE ON public.roles
  FOR EACH ROW EXECUTE FUNCTION public.fn_actualizar_timestamp();

CREATE TRIGGER trg_perfiles_timestamp
  BEFORE UPDATE ON public.perfiles
  FOR EACH ROW EXECUTE FUNCTION public.fn_actualizar_timestamp();

CREATE TRIGGER trg_categorias_timestamp
  BEFORE UPDATE ON public.categorias
  FOR EACH ROW EXECUTE FUNCTION public.fn_actualizar_timestamp();

CREATE TRIGGER trg_productos_timestamp
  BEFORE UPDATE ON public.productos
  FOR EACH ROW EXECUTE FUNCTION public.fn_actualizar_timestamp();

CREATE TRIGGER trg_proveedores_timestamp
  BEFORE UPDATE ON public.proveedores
  FOR EACH ROW EXECUTE FUNCTION public.fn_actualizar_timestamp();

CREATE TRIGGER trg_compras_timestamp
  BEFORE UPDATE ON public.compras
  FOR EACH ROW EXECUTE FUNCTION public.fn_actualizar_timestamp();

CREATE TRIGGER trg_ventas_timestamp
  BEFORE UPDATE ON public.ventas
  FOR EACH ROW EXECUTE FUNCTION public.fn_actualizar_timestamp();


-- Función: auto-numeración de compras (C-2026-001)
CREATE OR REPLACE FUNCTION public.fn_numeracion_compra()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  correlativo INTEGER;
BEGIN
  SELECT COUNT(*) + 1 INTO correlativo FROM public.compras;
  NEW.numero := 'C-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(correlativo::TEXT, 3, '0');
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_compra_numeracion
  BEFORE INSERT ON public.compras
  FOR EACH ROW EXECUTE FUNCTION public.fn_numeracion_compra();


-- Función: auto-numeración de ventas (V-2026-001)
CREATE OR REPLACE FUNCTION public.fn_numeracion_venta()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  correlativo INTEGER;
BEGIN
  SELECT COUNT(*) + 1 INTO correlativo FROM public.ventas;
  NEW.numero := 'V-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(correlativo::TEXT, 3, '0');
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_venta_numeracion
  BEFORE INSERT ON public.ventas
  FOR EACH ROW EXECUTE FUNCTION public.fn_numeracion_venta();


-- Función: crear perfil automáticamente al registrar un nuevo usuario en Supabase Auth
CREATE OR REPLACE FUNCTION public.fn_crear_perfil_usuario()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.perfiles (id, nombre, correo)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nombre', split_part(NEW.email, '@', 1)),
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_nuevo_usuario_perfil
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.fn_crear_perfil_usuario();


-- Función: incrementar stock de un producto (llamada desde compras)
CREATE OR REPLACE FUNCTION public.incrementar_stock(
  p_producto_id UUID,
  p_cantidad    INTEGER
)
RETURNS VOID LANGUAGE plpgsql AS $$
BEGIN
  UPDATE public.productos
  SET stock = stock + p_cantidad,
      actualizado_en = NOW()
  WHERE id = p_producto_id;
END;
$$;


-- Función: decrementar stock de un producto (llamada desde ventas)
CREATE OR REPLACE FUNCTION public.decrementar_stock(
  p_producto_id UUID,
  p_cantidad    INTEGER
)
RETURNS VOID LANGUAGE plpgsql AS $$
BEGIN
  UPDATE public.productos
  SET stock = GREATEST(stock - p_cantidad, 0),
      actualizado_en = NOW()
  WHERE id = p_producto_id;
END;
$$;


-- Función: resumen de ventas agrupadas por período (día / semana / mes)
CREATE OR REPLACE FUNCTION public.ventas_por_periodo(p_agrupacion TEXT DEFAULT 'mes')
RETURNS TABLE (
  periodo TEXT,
  total_ventas NUMERIC,
  cantidad_ventas BIGINT
) LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY
  SELECT
    CASE p_agrupacion
      WHEN 'dia'    THEN TO_CHAR(creado_en, 'YYYY-MM-DD')
      WHEN 'semana' THEN TO_CHAR(DATE_TRUNC('week', creado_en), 'YYYY-MM-DD')
      ELSE               TO_CHAR(creado_en, 'YYYY-MM')
    END AS periodo,
    SUM(total)  AS total_ventas,
    COUNT(*)    AS cantidad_ventas
  FROM public.ventas
  WHERE estado = 'completada'
  GROUP BY 1
  ORDER BY 1 DESC
  LIMIT 12;
END;
$$;


-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================
ALTER TABLE public.roles           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permisos_roles  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.perfiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categorias      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.productos       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kardex          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proveedores     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compras         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.detalles_compra ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ventas          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.detalles_venta  ENABLE ROW LEVEL SECURITY;

-- Política: solo usuarios autenticados pueden leer y escribir
-- (En producción puedes afinar por rol con JWT claims)

CREATE POLICY "Autenticados pueden leer roles"
  ON public.roles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Autenticados pueden leer y escribir perfiles"
  ON public.perfiles FOR ALL TO authenticated USING (true);

CREATE POLICY "Autenticados pueden leer y escribir categorias"
  ON public.categorias FOR ALL TO authenticated USING (true);

CREATE POLICY "Autenticados pueden leer y escribir productos"
  ON public.productos FOR ALL TO authenticated USING (true);

CREATE POLICY "Autenticados pueden leer y escribir kardex"
  ON public.kardex FOR ALL TO authenticated USING (true);

CREATE POLICY "Autenticados pueden leer y escribir proveedores"
  ON public.proveedores FOR ALL TO authenticated USING (true);

CREATE POLICY "Autenticados pueden leer y escribir compras"
  ON public.compras FOR ALL TO authenticated USING (true);

CREATE POLICY "Autenticados pueden leer y escribir detalles_compra"
  ON public.detalles_compra FOR ALL TO authenticated USING (true);

CREATE POLICY "Autenticados pueden leer y escribir ventas"
  ON public.ventas FOR ALL TO authenticated USING (true);

CREATE POLICY "Autenticados pueden leer y escribir detalles_venta"
  ON public.detalles_venta FOR ALL TO authenticated USING (true);

CREATE POLICY "Autenticados pueden leer permisos_roles"
  ON public.permisos_roles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Autenticados pueden escribir permisos_roles"
  ON public.permisos_roles FOR ALL TO authenticated USING (true);

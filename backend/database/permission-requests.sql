-- =============================================
-- TABLA: permission_requests (Solicitudes de Permisos)
-- =============================================
CREATE TABLE IF NOT EXISTS public.permission_requests (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  office_id   UUID        REFERENCES public.oficinas(id) ON DELETE SET NULL,
  permission_type_id UUID  REFERENCES public.permission_types(id) ON DELETE SET NULL,
  request_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  start_time  TIME        NOT NULL,
  end_time    TIME        NOT NULL,
  status      VARCHAR(20) NOT NULL DEFAULT 'Pendiente'
              CHECK (status IN ('Pendiente', 'Aprobada', 'Rechazada', 'Cancelada')),
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- TABLA: permission_types (Tipos de Permisos)
-- =============================================
CREATE TABLE IF NOT EXISTS public.permission_types (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre      VARCHAR(100) NOT NULL UNIQUE,
  descripcion TEXT,
  activo      BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- TABLA: oficinas (Oficinas)
-- =============================================
CREATE TABLE IF NOT EXISTS public.oficinas (
  id          UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre      VARCHAR(100) NOT NULL UNIQUE,
  ubicacion   VARCHAR(200),
  telefono    VARCHAR(20),
  activo      BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- =============================================
-- ÍNDICES
-- =============================================
CREATE INDEX IF NOT EXISTS idx_permission_requests_user ON public.permission_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_permission_requests_status ON public.permission_requests(status);
CREATE INDEX IF NOT EXISTS idx_permission_requests_created_at ON public.permission_requests(created_at DESC);

-- =============================================
-- TRIGGER para actualizar updated_at
-- =============================================
CREATE TRIGGER trg_permission_requests_timestamp
  BEFORE UPDATE ON public.permission_requests
  FOR EACH ROW EXECUTE FUNCTION public.fn_actualizar_timestamp();

CREATE TRIGGER trg_permission_types_timestamp
  BEFORE UPDATE ON public.permission_types
  FOR EACH ROW EXECUTE FUNCTION public.fn_actualizar_timestamp();

CREATE TRIGGER trg_oficinas_timestamp
  BEFORE UPDATE ON public.oficinas
  FOR EACH ROW EXECUTE FUNCTION public.fn_actualizar_timestamp();

-- =============================================
-- DATOS INICIALES
-- =============================================
INSERT INTO public.permission_types (nombre, descripcion) VALUES
  ('Permiso de salida', 'Permiso para salir de la oficina'),
  ('Permiso de ausencia', 'Permiso de ausencia del trabajo'),
  ('Licencia', 'Licencia remunerada o no remunerada'),
  ('Capacitación', 'Participación en capacitación o curso')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO public.oficinas (nombre, ubicacion, telefono) VALUES
  ('Oficina Lima', 'Lima, Perú', '01-234-5678'),
  ('Oficina Arequipa', 'Arequipa, Perú', '054-234-5678')
ON CONFLICT (nombre) DO NOTHING;

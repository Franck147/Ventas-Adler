-- =============================================
-- CREAR USUARIO ADMINISTRADOR
-- Sistema de Ventas e Inventario
-- Ejecutar DESPUÉS de schema.sql y seed.sql
-- =============================================
-- Usuario: Franck Adler
-- Correo:  adler@sisventas.com
-- =============================================


-- PASO 1: Crear el usuario en Supabase Auth
-- Este INSERT crea el usuario directamente en la tabla de autenticación.
-- La contraseña se hashea con bcrypt (pgcrypto).
DO $$
DECLARE
  v_user_id UUID := uuid_generate_v4();
BEGIN

  -- Insertar en auth.users (tabla interna de Supabase)
  INSERT INTO auth.users (
    id,
    instance_id,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    is_super_admin,
    role,
    aud,
    created_at,
    updated_at,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change
  ) VALUES (
    v_user_id,
    '00000000-0000-0000-0000-000000000000',
    'adler@sisventas.com',
    crypt('admin123', gen_salt('bf')),  -- contraseña hasheada
    NOW(),                              -- correo confirmado automáticamente
    '{"provider":"email","providers":["email"]}',
    '{"nombre":"Franck Adler"}',
    FALSE,
    'authenticated',
    'authenticated',
    NOW(),
    NOW(),
    '', '', '', ''
  );

  -- PASO 2: Actualizar el perfil con el rol de Administrador
  -- (El trigger fn_crear_perfil_usuario ya crea el perfil básico,
  --  aquí solo actualizamos el rol y datos adicionales)
  UPDATE public.perfiles
  SET
    nombre  = 'Franck Adler',
    correo  = 'adler@sisventas.com',
    rol_id  = (SELECT id FROM public.roles WHERE nombre = 'Administrador' LIMIT 1),
    tipo    = 'usuario',
    activo  = TRUE
  WHERE id = v_user_id;

  RAISE NOTICE '✅ Usuario administrador creado exitosamente';
  RAISE NOTICE '   ID:     %', v_user_id;
  RAISE NOTICE '   Correo: adler@sisventas.com';
  RAISE NOTICE '   Rol:    Administrador';

END;
$$;


-- =============================================
-- CREAR SEGUNDO USUARIO ADMINISTRADOR
-- Usuario: Mederick
-- Correo:  mederick@sisventas.com
-- =============================================

DO $$
DECLARE
  v_user_id UUID := uuid_generate_v4();
BEGIN

  INSERT INTO auth.users (
    id,
    instance_id,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    is_super_admin,
    role,
    aud,
    created_at,
    updated_at,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change
  ) VALUES (
    v_user_id,
    '00000000-0000-0000-0000-000000000000',
    'mederick@sisventas.com',
    crypt('admin123', gen_salt('bf')),  -- contraseña hasheada
    NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"nombre":"Mederick"}',
    FALSE,
    'authenticated',
    'authenticated',
    NOW(),
    NOW(),
    '', '', '', ''
  );

  UPDATE public.perfiles
  SET
    nombre  = 'Mederick',
    correo  = 'mederick@sisventas.com',
    rol_id  = (SELECT id FROM public.roles WHERE nombre = 'Administrador' LIMIT 1),
    tipo    = 'usuario',
    activo  = TRUE
  WHERE id = v_user_id;

  RAISE NOTICE '✅ Usuario administrador Mederick creado exitosamente';
  RAISE NOTICE '   Correo: mederick@sisventas.com';
  RAISE NOTICE '   Rol:    Administrador';

END;
$$;


-- =============================================
-- CREAR USUARIO CLIENTE
-- Usuario: Luka
-- Correo:  luka@sisventas.com
-- =============================================

DO $$
DECLARE
  v_user_id UUID := uuid_generate_v4();
BEGIN

  INSERT INTO auth.users (
    id,
    instance_id,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    is_super_admin,
    role,
    aud,
    created_at,
    updated_at,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change
  ) VALUES (
    v_user_id,
    '00000000-0000-0000-0000-000000000000',
    'luka@sisventas.com',
    crypt('admin123', gen_salt('bf')),  -- contraseña hasheada
    NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"nombre":"Luka"}',
    FALSE,
    'authenticated',
    'authenticated',
    NOW(),
    NOW(),
    '', '', '', ''
  );

  UPDATE public.perfiles
  SET
    nombre  = 'Luka',
    correo  = 'luka@sisventas.com',
    rol_id  = (SELECT id FROM public.roles WHERE nombre = 'Cliente' LIMIT 1),
    tipo    = 'cliente',
    activo  = TRUE
  WHERE id = v_user_id;

  RAISE NOTICE '✅ Usuario cliente Luka creado exitosamente';
  RAISE NOTICE '   Correo: luka@sisventas.com';
  RAISE NOTICE '   Rol:    Cliente';

END;
$$;


-- =============================================
-- VERIFICAR QUE TODO SE CREÓ CORRECTAMENTE
-- =============================================
SELECT
  p.id,
  p.nombre,
  p.correo,
  r.nombre AS rol,
  p.tipo,
  p.activo,
  p.creado_en
FROM public.perfiles p
LEFT JOIN public.roles r ON r.id = p.rol_id
ORDER BY p.creado_en DESC;

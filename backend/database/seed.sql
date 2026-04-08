-- =============================================
-- DATOS INICIALES (SEED)
-- Sistema de Ventas e Inventario
-- Ejecutar DESPUÉS de schema.sql
-- =============================================


-- =============================================
-- ROLES DEL SISTEMA
-- =============================================
INSERT INTO public.roles (nombre, descripcion) VALUES
  ('Administrador', 'Acceso completo a todos los módulos del sistema'),
  ('Vendedor',      'Puede registrar ventas y consultar inventario'),
  ('Almacenero',    'Gestiona inventario, compras y kardex'),
  ('Contador',      'Acceso solo a reportes y consultas financieras'),
  ('Cliente',       'Perfil de cliente externo')
ON CONFLICT (nombre) DO NOTHING;


-- =============================================
-- PERMISOS POR ROL
-- =============================================

-- Administrador: acceso total
INSERT INTO public.permisos_roles (rol_id, permiso)
SELECT r.id, p.permiso
FROM public.roles r,
  (VALUES
    ('productos.ver'), ('productos.crear'), ('productos.editar'), ('productos.eliminar'),
    ('categorias.ver'), ('categorias.crear'), ('categorias.editar'), ('categorias.eliminar'),
    ('kardex.ver'),
    ('proveedores.ver'), ('proveedores.crear'), ('proveedores.editar'), ('proveedores.eliminar'),
    ('compras.ver'), ('compras.crear'), ('compras.anular'),
    ('ventas.ver'), ('ventas.crear'), ('ventas.anular'),
    ('usuarios.ver'), ('usuarios.crear'), ('usuarios.editar'), ('usuarios.eliminar'),
    ('roles.ver'), ('roles.editar'),
    ('reportes.ver'), ('reportes.exportar')
  ) AS p(permiso)
WHERE r.nombre = 'Administrador'
ON CONFLICT (rol_id, permiso) DO NOTHING;

-- Vendedor
INSERT INTO public.permisos_roles (rol_id, permiso)
SELECT r.id, p.permiso
FROM public.roles r,
  (VALUES
    ('productos.ver'),
    ('categorias.ver'),
    ('ventas.ver'), ('ventas.crear')
  ) AS p(permiso)
WHERE r.nombre = 'Vendedor'
ON CONFLICT (rol_id, permiso) DO NOTHING;

-- Almacenero
INSERT INTO public.permisos_roles (rol_id, permiso)
SELECT r.id, p.permiso
FROM public.roles r,
  (VALUES
    ('productos.ver'), ('productos.crear'), ('productos.editar'),
    ('categorias.ver'), ('categorias.crear'),
    ('kardex.ver'),
    ('proveedores.ver'), ('proveedores.crear'), ('proveedores.editar'),
    ('compras.ver'), ('compras.crear')
  ) AS p(permiso)
WHERE r.nombre = 'Almacenero'
ON CONFLICT (rol_id, permiso) DO NOTHING;

-- Contador
INSERT INTO public.permisos_roles (rol_id, permiso)
SELECT r.id, p.permiso
FROM public.roles r,
  (VALUES
    ('productos.ver'),
    ('compras.ver'),
    ('ventas.ver'),
    ('reportes.ver'), ('reportes.exportar')
  ) AS p(permiso)
WHERE r.nombre = 'Contador'
ON CONFLICT (rol_id, permiso) DO NOTHING;


-- =============================================
-- CATEGORÍAS DE PRODUCTOS
-- =============================================
INSERT INTO public.categorias (nombre, descripcion) VALUES
  ('Electrónica',    'Dispositivos y equipos electrónicos'),
  ('Periféricos',    'Accesorios para computadoras y dispositivos'),
  ('Almacenamiento', 'Discos duros, SSDs, memorias USB y tarjetas'),
  ('Audio y Video',  'Audífonos, parlantes, cámaras web y micrófonos'),
  ('Monitores',      'Pantallas, displays y proyectores'),
  ('Redes',          'Routers, switches, cables de red y accesorios'),
  ('Cables',         'Cables HDMI, USB, VGA, DisplayPort y adaptadores'),
  ('Cargadores',     'Cargadores, fuentes de poder y baterías'),
  ('Software',       'Licencias, antivirus y aplicaciones'),
  ('Otros',          'Productos varios y misceláneos')
ON CONFLICT (nombre) DO NOTHING;


-- =============================================
-- PROVEEDORES DE EJEMPLO
-- =============================================
INSERT INTO public.proveedores (nombre, ruc, contacto, telefono, correo) VALUES
  ('TechWorld SAC',       '20123456789', 'Carlos Mendoza',  '987-654-321', 'ventas@techworld.pe'),
  ('Distribuidora Lima',  '20987654321', 'Ana Torres',      '912-345-678', 'pedidos@distlima.pe'),
  ('Importaciones Sur',   '20456789123', 'Juan Ríos',       '965-123-456', 'compras@impsur.pe')
ON CONFLICT DO NOTHING;


-- =============================================
-- PRODUCTOS DE EJEMPLO
-- =============================================
INSERT INTO public.productos (codigo, nombre, descripcion, categoria_id, precio_compra, precio_venta, stock, stock_minimo, unidad_medida)
SELECT
  p.codigo, p.nombre, p.descripcion,
  c.id AS categoria_id,
  p.precio_compra, p.precio_venta,
  p.stock, p.stock_minimo, p.unidad_medida
FROM (VALUES
  ('PROD-001', 'Laptop HP 15"',          'Laptop Intel Core i5, 8GB RAM, 256GB SSD',  'Electrónica',    650.00, 1200.00, 15, 5, 'unidad'),
  ('PROD-002', 'Mouse Inalámbrico',      'Mouse óptico inalámbrico 1600 DPI',          'Periféricos',     25.00,   49.90,  3, 5, 'unidad'),
  ('PROD-003', 'Teclado Mecánico',       'Teclado mecánico RGB switch azul',           'Periféricos',     85.00,  150.00,  8, 5, 'unidad'),
  ('PROD-004', 'Monitor 27" FHD',        'Monitor LED Full HD 75Hz sin bordes',        'Monitores',      280.00,  499.00,  4, 3, 'unidad'),
  ('PROD-005', 'Audífonos Bluetooth',    'Audífonos over-ear con cancelación de ruido','Audio y Video',   45.00,   89.90, 20, 5, 'unidad'),
  ('PROD-006', 'Webcam HD 1080p',        'Cámara web Full HD con micrófono integrado', 'Audio y Video',   30.00,   65.00,  5, 3, 'unidad'),
  ('PROD-007', 'Hub USB 7 puertos',      'Hub USB 3.0 con 7 puertos y alimentador',   'Periféricos',     18.00,   35.00, 30, 5, 'unidad'),
  ('PROD-008', 'SSD 1TB M.2',            'Disco SSD NVMe M.2 velocidad 3500MB/s',      'Almacenamiento',  90.00,  160.00, 10, 5, 'unidad'),
  ('PROD-009', 'RAM 16GB DDR4',          'Memoria RAM 16GB 3200MHz compatible AMD/Intel','Almacenamiento',55.00,   99.00,  7, 5, 'unidad'),
  ('PROD-010', 'Mousepad XL',            'Mousepad gaming extra large 80x40cm',        'Periféricos',     12.00,   25.00, 25, 5, 'unidad'),
  ('PROD-011', 'Cable HDMI 2m',          'Cable HDMI 2.0 4K 60Hz dorado',              'Cables',           5.00,   12.00, 50, 10,'unidad'),
  ('PROD-012', 'Cargador USB-C 65W',     'Cargador GaN USB-C 65W carga rápida',        'Cargadores',      15.00,   29.90, 12, 5, 'unidad')
) AS p(codigo, nombre, descripcion, cat_nombre, precio_compra, precio_venta, stock, stock_minimo, unidad_medida)
JOIN public.categorias c ON c.nombre = p.cat_nombre
ON CONFLICT (codigo) DO NOTHING;

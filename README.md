# Sistema de Ventas e Inventario

Sistema completo de ventas e inventario desarrollado con **Angular 17** (frontend) y **NestJS + Supabase** (backend).

## Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | Angular 17 · Standalone Components · Signals · SCSS |
| Backend | NestJS 10 · Supabase · Swagger |
| Base de datos | Supabase (PostgreSQL) |

## Estructura del proyecto

```
sistema-ventas/
├── frontend/   → Angular 17 (puerto 4200)
└── backend/    → NestJS + Supabase (puerto 3000)
```

## Módulos del sistema

- **Inventario** — Productos, Categorías, Kardex
- **Compras** — Proveedores, Historial, Nueva Compra
- **Ventas** — Historial, Punto de Venta (POS)
- **Administración** — Usuarios, Roles y Permisos
- **Reportes** — Dashboard de métricas y KPIs

## Instalación y ejecución

### Backend

```bash
cd backend
npm install
cp .env.example .env   # Configura las credenciales de Supabase
npm run start:dev
```

Swagger disponible en: `http://localhost:3000/api/docs`

### Frontend

```bash
cd frontend
npm install
ng serve
```

Aplicación disponible en: `http://localhost:4200`

## Variables de entorno (backend)

Copia `.env.example` a `.env` y completa los valores:

```env
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_ANON_KEY=tu-clave-anonima
SUPABASE_SERVICE_ROLE_KEY=tu-clave-servicio
JWT_SECRET=tu-secreto-jwt
```

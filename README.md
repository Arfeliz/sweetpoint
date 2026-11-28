# Sweet Point — Catálogo Web y Panel Admin

Aplicación web para el catálogo público y panel administrativo de **Sweet Point**, diseñada con enfoque *mobile-first* para que los clientes exploren **Bandejas**, **Cajitas** y **Extras** (precios en **RD$**), personalicen su pedido y lo envíen de forma estructurada por **WhatsApp**.

## Stack Tecnológico

- **Frontend:** React 19, TypeScript (`strict: true`), Vite 6, ESLint, `@supabase/supabase-js`.
- **Backend:** Node.js (ESM), Express, TypeScript (`strict: true`), Zod, `@supabase/supabase-js`.
- **Base de datos / BaaS:** Supabase (PostgreSQL, Auth y Storage).

## Estructura del Proyecto

```text
sweetpoint/
├── frontend/                   # Aplicación React + TypeScript (Vite)
│   ├── src/
│   │   ├── components/         # Componentes de interfaz (UI)
│   │   ├── hooks/              # Hooks de estado y lógica de vista
│   │   ├── services/           # Clientes y servicios de API / Supabase
│   │   ├── styles/             # Estilos globales
│   │   └── types/              # Tipos TypeScript compartidos y de BD
│   ├── .env.example            # Plantilla de variables locales del frontend
│   └── package.json
├── backend/                    # API Node.js + TypeScript y configuración Supabase
│   ├── src/
│   │   ├── config/             # Carga y validación de variables de entorno (Zod)
│   │   ├── lib/                # Fábricas de clientes Supabase
│   │   ├── routes/             # Rutas HTTP (Express)
│   │   ├── services/           # Servicios de negocio
│   │   └── types/              # Tipos de dominio y base de datos
│   ├── supabase/
│   │   ├── config.toml         # Configuración local de Supabase
│   │   ├── migrations/         # Migraciones SQL de PostgreSQL
│   │   └── seed.sql            # Datos semilla locales
│   ├── .env.example            # Plantilla de variables locales del backend
│   └── package.json
├── ENTREGABLES.md              # Registro histórico de entregables completados
└── README.md                   # Esta guía
```

## Requisitos Previos

- **Node.js** `v20` o superior (incluye `npm`).
- **Git** instalado.
- *(Opcional, para base de datos local)* **Docker Desktop** y **Supabase CLI**.

> **Nota para Windows (PowerShell):** Si tu sistema tiene `ExecutionPolicy` en modo `Restricted` y bloquea `npm` o `npx`, usa `npm.cmd` y `npx.cmd` en lugar de `npm` y `npx`.

## Guía de Instalación

### 1. Clonar el repositorio

```bash
git clone <URL-DEL-REPOSITORIO>
cd sweetpoint
```

### 2. Instalar dependencias

Instala las dependencias del **backend** y del **frontend** por separado:

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Configurar variables de entorno

Copia los archivos `.env.example` a `.env` en ambas carpetas. Nunca subas archivos `.env` con credenciales reales al repositorio.

**Linux / macOS / Git Bash:**
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

**Windows (PowerShell):**
```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

#### Variables de `backend/.env`

| Variable | Valor por defecto local | Descripción |
| --- | --- | --- |
| `NODE_ENV` | `development` | Entorno de ejecución (`development`, `test`, `production`). |
| `PORT` | `4000` | Puerto donde escucha la API de Express. |
| `CORS_ORIGIN` | `http://localhost:5173` | Origen permitido para peticiones CORS desde el frontend. |
| `SUPABASE_URL` | `http://127.0.0.1:54321` | URL de la instancia local o remota de Supabase. |
| `SUPABASE_ANON_KEY` | *(clave local)* | Clave pública anónima de Supabase. |
| `SUPABASE_SERVICE_ROLE_KEY` | *(clave local)* | Clave de servicio para operaciones administrativas en el backend. |

#### Variables de `frontend/.env`

| Variable | Valor por defecto local | Descripción |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:4000` | URL base del backend local. |
| `VITE_SUPABASE_URL` | `http://127.0.0.1:54321` | URL de Supabase para el cliente web. |
| `VITE_SUPABASE_ANON_KEY` | *(clave local)* | Clave pública anónima de Supabase (**nunca** usar `SERVICE_ROLE_KEY` aquí). |

## Ejecución en Desarrollo

Abre dos terminales en la raíz del proyecto:

### Terminal 1 — Backend (puerto `4000`)

```bash
cd backend
npm run dev
```

Verifica que el servidor responda entrando a `http://localhost:4000/health`.

### Terminal 2 — Frontend (puerto `5173`)

```bash
cd frontend
npm run dev
```

Abre la aplicación en `http://localhost:5173`.

### (Opcional) Levantar Supabase Local

Si tienes **Docker** y **Supabase CLI** instalados, puedes iniciar el stack local de Supabase usando la configuración de `backend/supabase/config.toml`:

```bash
cd backend
supabase start
```

Puertos locales configurados:
- **API de Supabase:** `http://127.0.0.1:54321`
- **PostgreSQL:** `127.0.0.1:54322`
- **Supabase Studio:** `http://127.0.0.1:54323`

Al finalizar, copia `anon key` y `service_role key` que muestra `supabase start` en tus archivos `.env` locales.

## Scripts Disponibles

### En `frontend/`

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo con Vite. |
| `npm run typecheck` | Ejecuta la verificación de tipos con TypeScript (`tsc --noEmit`). |
| `npm run lint` | Ejecuta ESLint en el proyecto. |
| `npm run build` | Verifica tipos y genera el bundle de producción en `frontend/dist/`. |
| `npm run preview` | Previsualiza localmente la compilación de producción. |

### En `backend/`

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor Node.js con recarga automática (`tsx watch`). |
| `npm run typecheck` | Ejecuta la verificación de tipos con TypeScript (`tsc --noEmit`). |
| `npm run lint` | Ejecuta ESLint en el proyecto. |
| `npm run build` | Compila TypeScript a JavaScript en `backend/dist/`. |
| `npm run start` | Ejecuta la versión compilada (`node dist/index.js`). |

## Verificación Rápida Antes de Hacer Commit

```bash
# Validar frontend
cd frontend
npx tsc --noEmit && npm run lint && npm run build

# Validar backend
cd ../backend
npx tsc --noEmit && npm run lint && npm run build
```

## Publicación automática en GitHub Pages

El workflow `.github/workflows/deploy-pages.yml` compila y publica el frontend al hacer
push a `main`. También se puede ejecutar manualmente desde la pestaña **Actions**.

1. En GitHub, abre **Settings → Pages** y selecciona **GitHub Actions** como fuente de publicación.
2. En **Settings → Secrets and variables → Actions**, crea los secretos `VITE_SUPABASE_URL` y
   `VITE_SUPABASE_ANON_KEY` con los datos del proyecto Supabase. Sin ellos, el catálogo se muestra
   en modo demo y el inicio de sesión del panel `/admin` no estará disponible.
3. Haz push a `main`. Tras completar el workflow, el sitio estará en
   `https://arfeliz.github.io/sweetpoint/`.

El deploy publica solo el frontend estático. La API Express del backend no se despliega en GitHub
Pages; si se necesita exponerla, debe alojarse por separado.

## Estándares del Proyecto

- TypeScript estricto (`"strict": true`) sin usos de `any`.
- Separación clara entre componentes UI, hooks de estado y servicios de API/Supabase.
- Registro de avances y entregables documentado en [ENTREGABLES.md](./ENTREGABLES.md).

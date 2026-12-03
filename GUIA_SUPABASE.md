# Guía de Configuración de Supabase — Sweet Point

Esta guía explica paso a paso cómo configurar **Supabase** para conectar el catálogo web (`frontend/`) y la API (`backend/`) de **Sweet Point** con base de datos PostgreSQL, autenticación (Auth), políticas de seguridad (RLS) y almacenamiento de imágenes (Storage).

Puedes usar **Supabase en la nube (gratis, sin instalar Docker)** o **Supabase local (con Docker y Supabase CLI)**.

---

## Opción A: Supabase en la Nube (Recomendado si no usas Docker)

### 1. Crear el proyecto en Supabase

1. Entra a [supabase.com](https://supabase.com) e inicia sesión (puedes usar tu cuenta de GitHub).
2. Haz clic en **New project**.
3. Completa los datos:
   - **Name:** `sweetpoint`
   - **Database Password:** genera y guarda una contraseña segura.
   - **Region:** elige la más cercana (por ejemplo, *East US (North Virginia)* para República Dominicana).
4. Haz clic en **Create new project** y espera 1–2 minutos a que termine de aprovisionarse.

### 2. Obtener las credenciales del proyecto

1. En el menú izquierdo, ve a **Project Settings → API Keys** (y **Data API** para el Project URL).
2. Copia y ten a mano estos 3 valores:
   - **Project URL** (`https://<tu-proyecto>.supabase.co`, en **Project Settings → Data API**).
   - **Publishable key** (`sb_publishable_...`, o `anon` en la pestaña *Legacy anon, service_role API keys*).
   - **Secret key** (`sb_secret_...`, en la sección *Secret keys* —puedes crear una si no aparece— o `service_role` en la pestaña *Legacy anon, service_role API keys*). Esta clave es **solo** para el backend.

> ⚠️ **Seguridad:** Nunca pegues la `service_role` key en `frontend/.env` ni la subas a GitHub.

### 3. Crear las tablas, políticas RLS y bucket de imágenes

1. En el menú izquierdo de Supabase, abre **SQL Editor**.
2. Haz clic en **New query**.
3. Copia y pega el contenido de [backend/supabase/migrations/00000000000000_init.sql](./backend/supabase/migrations/00000000000000_init.sql) y pulsa **Run**.
4. Crea una nueva consulta, copia y pega el contenido completo de [backend/supabase/migrations/20261127000100_catalog_schema.sql](./backend/supabase/migrations/20261127000100_catalog_schema.sql) y pulsa **Run**.
5. Ejecuta también [backend/supabase/migrations/20261127000200_catalog_grants.sql](./backend/supabase/migrations/20261127000200_catalog_grants.sql) para otorgar los permisos `GRANT` necesarios a los roles `anon` y `authenticated` (sin esto, PostgreSQL devuelve `permission denied for table categories` aunque RLS esté configurado).
6. Ejecuta [backend/supabase/migrations/20261127000300_store_branding.sql](./backend/supabase/migrations/20261127000300_store_branding.sql) para habilitar la **foto de perfil** y el **lema** editables desde el panel admin (ver [GUIA_PANEL_ADMIN.md](./GUIA_PANEL_ADMIN.md)).
7. Ejecuta [backend/supabase/migrations/20261203000100_offers_category.sql](./backend/supabase/migrations/20261203000100_offers_category.sql) para crear la categoría inicial **Ofertas** (`/ofertas`).

Esto creará automáticamente:
- Tablas `public.categories`, `public.products` y `public.store_settings`.
- Función `public.is_admin()` y políticas **RLS** (lectura pública de catálogo disponible y escritura restringida solo a administradores).
- Bucket público de lectura **`product-images`** en **Storage** (subida restringida a administradores).

### 4. Cargar los datos iniciales (Seed)

1. Abre una nueva consulta en **SQL Editor**.
2. Copia y pega el contenido de [backend/supabase/seed.sql](./backend/supabase/seed.sql) y pulsa **Run**.
3. **Importante:** ese archivo carga productos, número de WhatsApp y cuentas bancarias de ejemplo. Cámbialos por los datos reales de Sweet Point desde **Table Editor → `store_settings` y `products`**.

---

## Opción B: Supabase Local (Con Docker y Supabase CLI)

Si prefieres desarrollar sin depender de la nube:

1. Instala **Docker Desktop** y asegúrate de que esté corriendo.
2. Instala **Supabase CLI** (en Windows puedes usar `winget` o `scoop`, o ejecutarlo con `npx.cmd supabase`).
3. Desde la carpeta `backend/`, inicia el entorno local:

```powershell
cd backend
supabase start
```

Esto aplica automáticamente las migraciones de `backend/supabase/migrations/` y ejecuta `backend/supabase/seed.sql` usando los puertos definidos en `backend/supabase/config.toml`:
- **API URL:** `http://127.0.0.1:54321`
- **PostgreSQL:** `127.0.0.1:54322`
- **Supabase Studio:** `http://127.0.0.1:54323`

Al terminar, `supabase start` imprimirá en consola tu `API URL`, `anon key` y `service_role key` locales.

---

## Paso Común: Configurar los archivos `.env`

### 1. Crear los archivos `.env` desde las plantillas

En PowerShell (desde la raíz del proyecto):

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

### 2. Completar `frontend/.env`

```env
VITE_API_URL=http://localhost:4000
VITE_SUPABASE_URL=https://<tu-proyecto>.supabase.co
VITE_SUPABASE_ANON_KEY=<tu-anon-key>
```

*(Si usas la Opción B local, usa `http://127.0.0.1:54321` y la `anon key` local.)*

### 3. Completar `backend/.env`

```env
NODE_ENV=development
PORT=4000
CORS_ORIGIN=http://localhost:5173

SUPABASE_URL=https://<tu-proyecto>.supabase.co
SUPABASE_ANON_KEY=<tu-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<tu-service-role-key>
```

---

## Crear el Usuario Administrador (Para RLS y Panel Admin)

Las políticas RLS de `20261127000100_catalog_schema.sql` verifican que el usuario tenga `"role": "admin"` dentro de `app_metadata` (un campo seguro que el usuario no puede editar por su cuenta).

1. En Supabase, ve a **Authentication → Users → Add user → Create new user**.
2. Ingresa el correo y contraseña del administrador de Sweet Point y marca **Auto Confirm User**.
3. Abre **SQL Editor** y ejecuta esta consulta reemplazando el correo:

```sql
UPDATE auth.users
SET raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
WHERE email = 'admin@sweetpoint.com';
```

4. Verifica que quedó asignado:

```sql
SELECT email, raw_app_meta_data
FROM auth.users
WHERE email = 'admin@sweetpoint.com';
```

---

## Subir Fotos de Productos y Configurar la Tienda

1. **Imágenes (`Storage`):**
   - Ve a **Storage → `product-images`**.
   - Sube las fotos de tus bandejas, cajitas y extras (límite configurado: 5 MB).
   - Copia la URL pública de cada imagen y pégala en la columna `image_url` de la tabla `products`.
2. **Datos de la tienda (`store_settings`):**
   - Abre **Table Editor → `store_settings`** (fila `id = 1`).
   - Actualiza:
     - `whatsapp_number`: número con código de país sin `+` ni espacios (ej. `18095551234`).
     - `min_advance_days`: `3` (días mínimos de anticipación).
     - `bank_accounts`: arreglo JSON con tus cuentas reales de Popular, BHD y Banreservas.
     - `delivery_zone_note`: nota sobre delivery en zonas cercanas al Millón.

---

## Verificar que la Conexión Funciona

1. Reinicia el servidor del frontend para que lea el nuevo `frontend/.env`:

```powershell
cd frontend
npm.cmd run dev
```

2. Abre `http://localhost:5173` en el navegador.
3. **Señal de éxito:**
   - El banner amarillo de **"Modo demo"** desaparece.
   - Los productos, precios en `RD$`, categorías y cuentas bancarias se cargan directamente desde tu base de datos de Supabase.
4. Si ves un mensaje de error en pantalla:
   - Revisa que `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` no tengan espacios extra ni comillas innecesarias.
   - Confirma que ejecutaste las migraciones y que `products` tiene filas con `is_available = true`.
   - Recuerda reiniciar `npm.cmd run dev` cada vez que edites `frontend/.env`.

---

## Checklist Rápido de Seguridad

- [ ] `frontend/.env` y `backend/.env` no aparecen en `git status` (están ignorados por `.gitignore`).
- [ ] `frontend/.env` solo usa `VITE_SUPABASE_ANON_KEY`, nunca `SUPABASE_SERVICE_ROLE_KEY`.
- [ ] RLS está activado en `categories`, `products`, `store_settings` y `storage.objects`.
- [ ] Los datos de ejemplo de `seed.sql` fueron reemplazados por los reales antes de publicar.

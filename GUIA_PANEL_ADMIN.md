# Guía de Uso del Panel Administrativo — Sweet Point

Esta guía explica cómo usar el panel privado de **Sweet Point** para gestionar el catálogo sin tocar código: productos, precios, fotos, disponibilidad, foto de perfil y datos del negocio.

> [!IMPORTANT]
> Antes de usar el panel, Supabase debe estar configurado y las migraciones ejecutadas. Si aún no lo has hecho, sigue primero [GUIA_SUPABASE.md](./GUIA_SUPABASE.md).

---

## 1. Acceder al panel

1. Abre el catálogo y agrega `/admin` al final de la dirección:
   - En local: `http://localhost:5173/admin`
   - En producción: `https://<tu-dominio>/admin`
2. Si no has iniciado sesión, te llevará automáticamente a `/admin/login`.
3. Ingresa el **correo y contraseña** del usuario administrador creado en Supabase.
4. Al entrar verás tres pestañas:
   - **📦 Productos**
   - **🗂️ Categorías**
   - **⚙️ Configuración de Tienda**

### Si aparece el aviso amarillo de "rol admin"

Significa que iniciaste sesión, pero tu usuario todavía no tiene permisos de administrador. Ejecuta esto en **Supabase → SQL Editor** (cambiando el correo) y vuelve a iniciar sesión:

```sql
UPDATE auth.users
SET raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
WHERE email = 'tu-correo@ejemplo.com';
```

> [!NOTE]
> Después de asignar el rol, cierra sesión y entra de nuevo para que el permiso se aplique.

---

## 2. Gestionar productos

### Buscar y filtrar
- Usa la barra **"Buscar producto..."** para encontrar por nombre o descripción.
- Usa el selector **"Todas las categorías"** para ver solo *Bandejas*, *Cajitas* o *Extras*.

### Crear un producto nuevo
1. Pulsa **+ Nuevo producto**.
2. Completa el formulario:

| Campo | Qué poner | Ejemplo |
| --- | --- | --- |
| **Foto** | Pulsa *Subir foto* (máx. 5 MB) | Foto de la bandeja |
| **Nombre** \* | Nombre visible en el catálogo | `Cumpleaños especial` |
| **Categoría** \* | Bandejas, Cajitas o Extras | `Bandejas` |
| **Precio (RD\$)** \* | Solo el número, sin comas | `4450` |
| **Disponibilidad** | Marcado = visible al público | ✅ |
| **Descripción breve** | Frase corta para el detalle | `Nuestra bandeja insignia…` |
| **Ítems incluidos** | Una línea por cada cosa que incluye | `Jugo de naranja 100% natural` |
| **Opciones elegibles** | Nombre + opciones separadas por coma | `Bizcocho` → `Tradicional, Beso de ángel` |

3. Pulsa **Guardar producto**. Verás una notificación verde de confirmación.

> [!TIP]
> Usa **+ Agregar línea** para sumar ítems y la **✕** para quitar uno. El orden en que los escribes es el orden en que se muestran.

### Editar un producto
1. Pulsa **Editar** en la fila del producto.
2. Cambia lo que necesites y pulsa **Guardar producto**.
3. Si cambias la foto, la foto anterior se borra automáticamente de Storage.

### Ocultar o mostrar un producto (sin borrarlo)
- Usa el interruptor **Activo** en la fila del producto.
- **Oculto** = no aparece en el catálogo público, pero sigue guardado (ideal para productos de temporada o agotados).

### Eliminar un producto
1. Pulsa **Eliminar**.
2. Confirma en la ventana **"¿Eliminar producto?"**.

> [!CAUTION]
> Eliminar es **permanente**: borra el producto y su foto. Si solo quieres que no se vea, usa el interruptor **Activo**.

---

## 3. Gestionar y ordenar categorías

En la pestaña **🗂️ Categorías** puedes controlar qué categorías aparecen en la primera vista (*link-hub*) y en las pestañas del catálogo, así como el **orden exacto** en que se muestran.

> [!NOTE]
> Los botones **«¿Cómo ordenar?»** y **«Escríbenos por WhatsApp»** siempre permanecen fijos al final de la primera vista; las categorías configuradas aquí aparecen justo encima en el orden elegido.

### Cambiar el orden de presentación
- Pulsa **↑** o **↓** en la fila de cualquier categoría para subirla o bajarla al instante.
- También puedes pulsar **Editar** y escribir directamente el número en **Orden de presentación** (`1`, `2`, `3`, …).

### Crear o editar una categoría
1. Pulsa **+ Nueva categoría** (o **Editar** en una existente).
2. Completa los campos:
   - **Nombre \*:** texto visible en botones, pestañas y tarjetas (ej. `Bandejas`, `Ofertas`).
   - **Orden de presentación \*:** posición numérica en la lista.
   - **Slug (URL) \*:** identificador para la ruta pública (`/categoria/<slug>`, o `/ofertas` si el slug es `ofertas`). Se genera automáticamente al crear.
   - **¿Incluye delivery?:** marca si los productos de esa categoría muestran el badge *"Incluye delivery"*.
   - **Inclusiones por defecto / descripción:** texto informativo que aparece debajo del título de la categoría y en el detalle de sus productos.
3. Pulsa **Guardar categoría**.

### Categoría y sección de Ofertas (`ofertas`)
- Cualquier producto asignado a la categoría con slug **`ofertas`** aparecerá automáticamente en la sección destacada **🔥 Ofertas Especiales** de la página principal (`/`) y en la ruta dedicada **`/ofertas`**.
- Si no hay productos disponibles en `Ofertas`, la sección destacada se oculta sola en el inicio.

### Eliminar una categoría
- Pulsa **Eliminar** y confirma.
- Por seguridad, no se puede eliminar una categoría mientras tenga productos asignados (el modal te avisará cuántos productos tiene; muévelos a otra categoría primero).

---

## 4. Configuración de la tienda

En la pestaña **⚙️ Configuración de Tienda** puedes editar:

### Foto de perfil y lema (primera vista del catálogo)
- **Foto de perfil:** es la foto circular que aparece arriba en la primera pantalla del catálogo.
  1. Pulsa **📷 Subir foto** o **Cambiar foto**.
  2. Elige una imagen **cuadrada** (recomendado mínimo 400×400 px, máximo 5 MB).
  3. Pulsa **Guardar configuración** para publicarla.
  4. Para volver al logo "SP", pulsa **Quitar foto** y guarda.
- **Lema bajo el nombre:** frase corta que aparece debajo de *Sweet Point* (máx. 120 caracteres).

> [!NOTE]
> La foto anterior se elimina automáticamente de Storage cuando la reemplazas o la quitas.

### Datos del negocio

| Campo | Para qué sirve | Formato |
| --- | --- | --- |
| **Número de WhatsApp** | Recibe los pedidos y alimenta los botones de WhatsApp | Solo dígitos con código de país: `18095551234` |
| **Días mínimos de anticipación** | Se muestra en "¿Cómo ordenar?" y valida la fecha del pedido | `3` |
| **Nota de zona de delivery** | Texto sobre la zona de entrega de las bandejas | `delivery en zonas cercanas al Millón en Santo Domingo` |
| **Cuentas bancarias** | Se muestran en "Transferencia o Depósito" | Banco, tipo, número y titular |

- Usa **+ Agregar banco** para sumar una cuenta y **Quitar cuenta** para eliminarla.
- Pulsa **Guardar configuración** al terminar.

---

## 5. Ver los cambios en el catálogo

- Pulsa **Ver catálogo** (arriba a la derecha) o abre la dirección principal (`/`).
- Recarga la página para ver los cambios publicados.
- Los atajos de la primera vista se generan automáticamente a partir de tus categorías y en el orden que configuraste, dejando fijos al final **¿Cómo ordenar?** y **Escríbenos por WhatsApp**.

---

## 6. Cerrar sesión

- Pulsa **Cerrar sesión** arriba a la derecha, sobre todo si usas una computadora compartida.

---

## 7. Solución de problemas

| Problema | Causa probable | Solución |
| --- | --- | --- |
| Aviso "Supabase no está configurado" en el login | Falta `frontend/.env` | Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` y reinicia `npm.cmd run dev` |
| "Invalid login credentials" | Correo o contraseña incorrectos | Verifica el usuario en **Supabase → Authentication → Users** |
| No deja guardar (error de permisos / RLS) | El usuario no tiene rol admin | Ejecuta el SQL de la sección 1 y vuelve a iniciar sesión |
| "permission denied for table …" | Faltan permisos `GRANT` | Ejecuta `20261127000200_catalog_grants.sql` en SQL Editor |
| Error al guardar la foto de perfil o el lema | Falta la migración de marca | Ejecuta `20261127000300_store_branding.sql` en SQL Editor |
| No aparece la categoría "Ofertas" | Falta la migración de ofertas | Ejecuta `20261203000100_offers_category.sql` en SQL Editor (o créala en **🗂️ Categorías** con slug `ofertas`) |
| No deja eliminar una categoría | Tiene productos asignados | Reasigna o elimina sus productos en **📦 Productos** primero |
| "Error al subir la imagen" | Imagen > 5 MB, formato no válido o bucket inexistente | Usa JPG/PNG/WebP de menos de 5 MB y verifica el bucket `product-images` |
| Un producto no aparece en el catálogo | Está marcado como **Oculto** | Activa el interruptor **Activo** |

---

## Buenas prácticas

- Usa fotos claras, con buena luz y en formato horizontal (4:3) para los productos.
- Revisa precios antes de guardar: se muestran tal cual al público en `RD$`.
- Prefiere **ocultar** en lugar de **eliminar** productos de temporada.
- Mantén actualizado el número de WhatsApp: todos los pedidos llegan ahí.

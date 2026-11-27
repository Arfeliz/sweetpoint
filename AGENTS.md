# Proyecto: Catálogo Web y Panel Admin — Sweet Point

## Stack Tecnológico
- **Frontend:** React + TypeScript (Vite).
- **Backend / BaaS:** Node.js + Supabase (PostgreSQL, Auth, Storage).
- **Moneda:** Pesos Dominicanos (RD$).

## Reglas de Negocio (Catálogo Sweet Point)
1. **Categorías principales:**
   - **Bandejas:** Incluyen caja de acetato, lazo, globo metálico, tarjeta dedicatoria y delivery en zonas cercanas al Millón (Santo Domingo).
   - **Cajitas:** Incluyen lazo y tarjeta dedicatoria (NO incluyen delivery).
   - **Extras / Servicios:** Ej. Ramo de 24 rosas importadas (se puede añadir a una bandeja o pedir solo).
2. **Políticas de pedido:**
   - Los pedidos deben agendarse con al menos **3 días de anticipación** (previa confirmación de disponibilidad).
   - Se debe consultar siempre si el destinatario tiene **alergias alimentarias**.
   - El pago se realiza por transferencia/depósito (Popular, BHD, Banreservas) enviando el comprobante por WhatsApp.
3. **Flujo principal:** El cliente arma su pedido en el carrito, llena los datos de personalización y envía un mensaje estructurado al WhatsApp del negocio.

## Estándares de Código
- TypeScript estricto (`strict: true`), sin `any`.
- Separación clara entre componentes UI, hooks de estado y servicios de API/Supabase.
- Diseño *mobile-first* (la mayoría de clientes abrirán el catálogo desde el celular para pedir por WhatsApp).

## Política de Entregables Obligatorios
Trabaja siempre de forma incremental. Cada tarea solicitada debe cerrarse como un **entregable funcional y verificable** (nunca dejes código a medias ni sin compilar).

Al finalizar cada cambio, debes entregar obligatoriamente este reporte estructurado al usuario:

### 📦 Entregable: [Nombre corto de la funcionalidad]
- **Qué se hizo:** Resumen directo de la funcionalidad o corrección completada.
- **Archivos tocados:** Lista exacta de archivos creados, modificados o eliminados.
- **Cómo probarlo:** Pasos concretos o URL/ruta local para que el usuario verifique que funciona (ej. `npm run dev` -> abrir `/admin` -> iniciar sesión).
- **Validación técnica:** Resultado real de `npx tsc --noEmit` y `npm run build` (✅ Pasó / ❌ Falló).
- **Siguiente paso sugerido:** Qué entregable lógico conviene construir a continuación.
- **Registro histórico:** Antes de hacer el commit, agrega una fila o ítem en `ENTREGABLES.md` con la fecha, el nombre del entregable y el estado (`✅ Completado`).

*(Inmediatamente después de mostrar este entregable, ejecuta el Flujo Obligatorio Post-Cambio: haz el commit y pregunta si se despliega a la nube).*

## Flujo Obligatorio Post-Cambio (Commit y Despliegue)
Cada vez que completes una tarea o cambio de código y verifiques que funciona correctamente:
1. **Validación previa:** Ejecuta las comprobaciones necesarias según lo modificado (`npx tsc --noEmit`, `npm run build` o pruebas locales) y verifica que no haya secretos ni archivos `.env` rastreados (`git status`).
2. **Commit automático:** Si todo pasa sin errores, haz `git add` de los archivos modificados y ejecuta un `git commit` usando **Conventional Commits** en español (ej. `feat(catalogo): agregar vista de detalle de producto`).
3. **Confirmación de despliegue:** **Nunca** ejecutes `git push` ni despliegues automáticamente. Muestra el resumen del commit realizado y pregunta exactamente:
   > *"El commit se creó correctamente (`<hash>` - `<mensaje>`). ¿Deseas hacer push a GitHub y desplegar este cambio a la nube ahora?"*
4. **Ejecución:** Solo si el usuario responde afirmativamente, ejecuta `git push origin main` (o la rama configurada) para disparar el workflow de CI/CD en GitHub Actions.
---
trigger: glob
globs: "frontend/**/*.ts, frontend/**/*.tsx, src/**/*.ts, src/**/*.tsx"
description: Estándares de React, TypeScript y diseño mobile-first para Sweet Point.
---

- Usa TypeScript estricto (`strict: true`). Prohibido usar `any`; define interfaces en `src/types/`.
- Diseña siempre *mobile-first* pensando en clientes que piden desde el celular hacia WhatsApp.
- Formatea todos los precios en Pesos Dominicanos (`RD$ 4,450`).
- Mantén los componentes UI puros y delega llamadas a Supabase/API a hooks o servicios en `src/services/`.
- No hardcodees el número de WhatsApp ni las cuentas bancarias; léelos desde `store_settings`.
---
trigger: glob
globs: "backend/**/*, supabase/**/*.sql"
description: Estándares de seguridad RLS, SQL y Node.js para el backend con Supabase.
---

- Toda tabla nueva en Supabase debe incluir políticas **RLS (Row Level Security)** activas en el mismo script SQL.
- Escribe migraciones idempotentes (`CREATE TABLE IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`).
- Valida payloads en Node.js antes de interactuar con Supabase o Storage.
- Nunca expongas la `SERVICE_ROLE_KEY` en el frontend ni en repositorios; usa variables de entorno (`.env`).
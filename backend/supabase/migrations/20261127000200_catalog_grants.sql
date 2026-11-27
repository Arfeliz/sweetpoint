-- Permisos SQL (GRANT) requeridos para que los roles `anon` y `authenticated`
-- puedan consultar/escribir las tablas del catálogo bajo las políticas RLS existentes.
-- Script idempotente.

GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON TABLE public.categories, public.products, public.store_settings
  TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON TABLE public.categories, public.products, public.store_settings
  TO authenticated;

GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

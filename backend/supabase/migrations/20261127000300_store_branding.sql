-- Sweet Point: datos de marca editables desde el panel admin.
-- Agrega la foto de perfil y el lema que se muestran en la primera vista del catálogo.
-- Script idempotente. Las políticas RLS y GRANT de `store_settings` ya existentes
-- cubren estas columnas (lectura pública, escritura solo admin).

ALTER TABLE public.store_settings
  ADD COLUMN IF NOT EXISTS profile_image_url text,
  ADD COLUMN IF NOT EXISTS tagline text;

UPDATE public.store_settings
SET tagline = 'Desayunos, bandejas y cajitas hechas con amor en Santo Domingo'
WHERE id = 1 AND tagline IS NULL;

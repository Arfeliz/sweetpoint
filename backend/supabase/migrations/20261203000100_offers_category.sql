-- Sweet Point: categoría inicial "Ofertas" para promociones y descuentos.
-- Script idempotente. Las políticas RLS y GRANT existentes de `public.categories`
-- cubren esta categoría automáticamente.

INSERT INTO public.categories (id, name, slug, includes_delivery, default_inclusions, display_order)
VALUES (
  '11111111-1111-4111-8111-000000000004',
  'Ofertas',
  'ofertas',
  false,
  'Promociones y descuentos por tiempo limitado. Sujeto a disponibilidad.',
  4
)
ON CONFLICT (slug) DO NOTHING;

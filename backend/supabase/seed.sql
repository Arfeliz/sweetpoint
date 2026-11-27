-- Datos semilla locales para Sweet Point.
-- IMPORTANTE: los productos, precios, número de WhatsApp y cuentas bancarias
-- son DATOS DE EJEMPLO. Reemplázalos por los del catálogo real antes de producción.
-- Script idempotente (ON CONFLICT).

INSERT INTO public.categories (id, name, slug, includes_delivery, default_inclusions, display_order)
VALUES
  ('11111111-1111-4111-8111-000000000001', 'Bandejas', 'bandejas', true,
   'Caja de acetato, lazo, globo metálico, tarjeta dedicatoria y delivery en zonas cercanas al Millón (Santo Domingo).', 1),
  ('11111111-1111-4111-8111-000000000002', 'Cajitas', 'cajitas', false,
   'Lazo y tarjeta dedicatoria. No incluye delivery.', 2),
  ('11111111-1111-4111-8111-000000000003', 'Extras', 'extras', false,
   'Complementos que puedes añadir a una bandeja o pedir solos.', 3)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  includes_delivery = EXCLUDED.includes_delivery,
  default_inclusions = EXCLUDED.default_inclusions,
  display_order = EXCLUDED.display_order;

INSERT INTO public.products (id, category_id, name, description, items_included, options, price, image_url, is_available)
VALUES
  ('22222222-2222-4222-8222-000000000001', '11111111-1111-4111-8111-000000000001',
   'Bandeja Desayuno Clásico',
   'Un desayuno completo para sorprender a esa persona especial.',
   ARRAY['Pancakes o waffles con sirope', 'Frutas frescas de temporada', 'Jugo natural', 'Sándwich de jamón y queso', 'Café o chocolate caliente'],
   '[{"name": "Elige", "choices": ["Pancakes", "Waffles"]}]'::jsonb,
   3950, NULL, true),
  ('22222222-2222-4222-8222-000000000002', '11111111-1111-4111-8111-000000000001',
   'Bandeja Dulce Momento',
   'Para los amantes de lo dulce: bizcocho, fresas y chocolate.',
   ARRAY['Mini bizcocho', 'Fresas con chocolate', 'Galletas decoradas', 'Jugo natural'],
   '[{"name": "Bizcocho", "choices": ["Tradicional", "Beso de ángel"]}]'::jsonb,
   4450, NULL, true),
  ('22222222-2222-4222-8222-000000000003', '11111111-1111-4111-8111-000000000002',
   'Cajita Sweet',
   'Un detalle pequeño, lleno de dulzura.',
   ARRAY['Mini bizcocho', 'Galletas decoradas', 'Bombones'],
   '[{"name": "Bizcocho", "choices": ["Tradicional", "Beso de ángel"]}]'::jsonb,
   1850, NULL, true),
  ('22222222-2222-4222-8222-000000000004', '11111111-1111-4111-8111-000000000003',
   'Ramo de 24 rosas importadas',
   'Añádelo a tu bandeja o pídelo solo.',
   ARRAY['24 rosas importadas', 'Envoltura decorativa'],
   '[]'::jsonb,
   4450, NULL, true)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  items_included = EXCLUDED.items_included,
  options = EXCLUDED.options,
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  is_available = EXCLUDED.is_available;

INSERT INTO public.store_settings (id, whatsapp_number, min_advance_days, bank_accounts, delivery_zone_note)
VALUES (
  1,
  '18090000000',
  3,
  '[
    {"bank": "Banco Popular", "account_type": "Ahorros", "account_number": "000-000000-0", "holder": "Sweet Point"},
    {"bank": "BHD", "account_type": "Ahorros", "account_number": "000-000000-0", "holder": "Sweet Point"},
    {"bank": "Banreservas", "account_type": "Ahorros", "account_number": "000-000000-0", "holder": "Sweet Point"}
  ]'::jsonb,
  'Delivery incluido en las bandejas para zonas cercanas al Millón (Santo Domingo).'
)
ON CONFLICT (id) DO UPDATE SET
  whatsapp_number = EXCLUDED.whatsapp_number,
  min_advance_days = EXCLUDED.min_advance_days,
  bank_accounts = EXCLUDED.bank_accounts,
  delivery_zone_note = EXCLUDED.delivery_zone_note;

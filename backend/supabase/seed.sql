-- Datos semilla del catálogo oficial de Sweet Point (basado en Catálogo de desayunos).
-- IMPORTANTE: el número de WhatsApp y los números de cuentas bancarias aquí
-- son marcadores de ejemplo para no subir datos personales al repositorio.
-- Actualiza `store_settings` directamente en Supabase Table Editor con tus datos reales.
-- Script idempotente (ON CONFLICT).

INSERT INTO public.categories (id, name, slug, includes_delivery, default_inclusions, display_order)
VALUES
  ('11111111-1111-4111-8111-000000000001', 'Bandejas', 'bandejas', true,
   'Todas nuestras bandejas incluyen: caja de acetato, lazo, globo metálico, tarjeta dedicatoria y delivery en zonas cercanas al Millón en Santo Domingo.', 1),
  ('11111111-1111-4111-8111-000000000002', 'Cajitas', 'cajitas', false,
   'Estas cajitas incluyen lazo y tarjeta dedicatoria (no incluyen delivery).', 2),
  ('11111111-1111-4111-8111-000000000003', 'Extras', 'extras', false,
   'Agrega un ramo de rosas a cualquiera de tus bandejas o encárgalo solo, con su tarjeta dedicatoria.', 3),
  ('11111111-1111-4111-8111-000000000004', 'Ofertas', 'ofertas', false,
   'Promociones y descuentos por tiempo limitado. Sujeto a disponibilidad.', 4)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  includes_delivery = EXCLUDED.includes_delivery,
  default_inclusions = EXCLUDED.default_inclusions,
  display_order = EXCLUDED.display_order;

INSERT INTO public.products (id, category_id, name, description, items_included, options, price, image_url, is_available)
VALUES
  ('22222222-2222-4222-8222-000000000001', '11111111-1111-4111-8111-000000000001',
   'Cumpleaños especial',
   'Nuestra bandeja insignia para celebrar cumpleaños inolvidables.',
   ARRAY[
     '1/4 de libra de bizcocho tradicional o beso de ángel',
     'Torre de pancakes o waffles',
     'Jugo de naranja 100% natural',
     'Rollitos de jamón de pavo y queso gouda',
     'Croissants rellenos de queso crema',
     'Yogurt',
     'Tequeños',
     'Delivery en zonas céntricas'
   ],
   '[{"name": "Bizcocho", "choices": ["Tradicional", "Beso de ángel"]}, {"name": "Torre", "choices": ["Pancakes", "Waffles"]}]'::jsonb,
   4450, NULL, true),
  ('22222222-2222-4222-8222-000000000002', '11111111-1111-4111-8111-000000000001',
   'HBD Dominicano',
   'El sabor típico dominicano en una bandeja de cumpleaños completa.',
   ARRAY[
     '1/4 de libra de bizcocho tradicional o beso de ángel',
     '2 bolas de mangú',
     '2 brochetas de salami y queso frito',
     'Jugo de naranja 100% natural',
     'Café capuchino',
     'Yogurt con granola',
     'Fresas',
     'Chocolates',
     'Delivery en zonas céntricas'
   ],
   '[{"name": "Bizcocho", "choices": ["Tradicional", "Beso de ángel"]}]'::jsonb,
   4250, NULL, true),
  ('22222222-2222-4222-8222-000000000003', '11111111-1111-4111-8111-000000000001',
   'Bandeja Premium',
   'La experiencia más completa con botella licorera, rosas y pancakes de Nutella.',
   ARRAY[
     'Jugo de naranja en botella licorera',
     'Fresas o frutas de temporada',
     'Tequeños',
     'Pastelitos',
     'Pancakes de Nutella con fresas',
     'Mangú, salami, queso de freír y omelette',
     'Rosas',
     'Delivery en zona céntrica'
   ],
   '[]'::jsonb,
   5500, NULL, true),
  ('22222222-2222-4222-8222-000000000004', '11111111-1111-4111-8111-000000000002',
   'Dominicanito',
   'Cajita con el auténtico desayuno dominicano.',
   ARRAY[
     'Jugo de naranja 100% natural',
     'Mangú',
     'Brochetas de queso frito y salami',
     'Brochetas de fresa o frutas de temporada',
     'Tequeños y salsa'
   ],
   '[]'::jsonb,
   1930, NULL, true),
  ('22222222-2222-4222-8222-000000000005', '11111111-1111-4111-8111-000000000002',
   'Cajita Especial',
   'Detalle dulce con waffles, fresas y tequeños.',
   ARRAY[
     'Jugo de naranja 100% natural',
     'Waffles con syrup y fresa',
     'Tequeños'
   ],
   '[]'::jsonb,
   1350, NULL, true),
  ('22222222-2222-4222-8222-000000000006', '11111111-1111-4111-8111-000000000002',
   'Venezolanita',
   'Cajita con sabores criollos: tequeños, empanaditas y arepitas.',
   ARRAY[
     'Jugo de naranja 100% natural',
     'Tequeños',
     'Empanaditas',
     'Arepitas',
     'Frutas'
   ],
   '[]'::jsonb,
   1850, NULL, true),
  ('22222222-2222-4222-8222-000000000007', '11111111-1111-4111-8111-000000000003',
   'Ramo de 24 rosas importadas',
   'Agrega un ramo de rosas a cualquiera de tus bandejas o encárgalo solo, con su tarjeta dedicatoria.',
   ARRAY['24 rosas importadas', 'Envoltura decorativa con lazo', 'Tarjeta dedicatoria'],
   '[]'::jsonb,
   4950, NULL, true),
  ('22222222-2222-4222-8222-000000000008', '11111111-1111-4111-8111-000000000004',
   'Combo Sweet Oferta',
   'Promoción especial por tiempo limitado ideal para sorprender sin gastar de más.',
   ARRAY['Mini bizcocho tradicional o beso de ángel', 'Jugo de naranja 100% natural', 'Tequeños con salsa', 'Tarjeta dedicatoria'],
   '[{"name": "Bizcocho", "choices": ["Tradicional", "Beso de ángel"]}]'::jsonb,
   2950, NULL, true)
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
    {"bank": "Popular", "account_type": "Cuenta Corriente", "account_number": "000000000", "holder": "Sweet Point"},
    {"bank": "BHD", "account_type": "Cuenta de Ahorros", "account_number": "00000000000", "holder": "Sweet Point"},
    {"bank": "Banreservas", "account_type": "Cuenta de Ahorros", "account_number": "0000000000", "holder": "Sweet Point"}
  ]'::jsonb,
  'delivery en zonas cercanas al Millón en Santo Domingo'
)
ON CONFLICT (id) DO UPDATE SET
  whatsapp_number = EXCLUDED.whatsapp_number,
  min_advance_days = EXCLUDED.min_advance_days,
  bank_accounts = EXCLUDED.bank_accounts,
  delivery_zone_note = EXCLUDED.delivery_zone_note;

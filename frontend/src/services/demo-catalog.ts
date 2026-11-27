import type { CatalogData } from '../types/index.ts';

/**
 * Catálogo de demostración usado solo cuando Supabase no está configurado
 * en `frontend/.env`. Refleja `backend/supabase/seed.sql` (datos de ejemplo).
 */
export const demoCatalog: CatalogData = {
  source: 'demo',
  categories: [
    {
      id: '11111111-1111-4111-8111-000000000001',
      name: 'Bandejas',
      slug: 'bandejas',
      includesDelivery: true,
      defaultInclusions:
        'Caja de acetato, lazo, globo metálico, tarjeta dedicatoria y delivery en zonas cercanas al Millón (Santo Domingo).',
      displayOrder: 1,
    },
    {
      id: '11111111-1111-4111-8111-000000000002',
      name: 'Cajitas',
      slug: 'cajitas',
      includesDelivery: false,
      defaultInclusions: 'Lazo y tarjeta dedicatoria. No incluye delivery.',
      displayOrder: 2,
    },
    {
      id: '11111111-1111-4111-8111-000000000003',
      name: 'Extras',
      slug: 'extras',
      includesDelivery: false,
      defaultInclusions: 'Complementos que puedes añadir a una bandeja o pedir solos.',
      displayOrder: 3,
    },
  ],
  products: [
    {
      id: '22222222-2222-4222-8222-000000000001',
      categoryId: '11111111-1111-4111-8111-000000000001',
      name: 'Bandeja Desayuno Clásico',
      description: 'Un desayuno completo para sorprender a esa persona especial.',
      itemsIncluded: [
        'Pancakes o waffles con sirope',
        'Frutas frescas de temporada',
        'Jugo natural',
        'Sándwich de jamón y queso',
        'Café o chocolate caliente',
      ],
      options: [{ name: 'Elige', choices: ['Pancakes', 'Waffles'] }],
      price: 3950,
      imageUrl: null,
      isAvailable: true,
    },
    {
      id: '22222222-2222-4222-8222-000000000002',
      categoryId: '11111111-1111-4111-8111-000000000001',
      name: 'Bandeja Dulce Momento',
      description: 'Para los amantes de lo dulce: bizcocho, fresas y chocolate.',
      itemsIncluded: ['Mini bizcocho', 'Fresas con chocolate', 'Galletas decoradas', 'Jugo natural'],
      options: [{ name: 'Bizcocho', choices: ['Tradicional', 'Beso de ángel'] }],
      price: 4450,
      imageUrl: null,
      isAvailable: true,
    },
    {
      id: '22222222-2222-4222-8222-000000000003',
      categoryId: '11111111-1111-4111-8111-000000000002',
      name: 'Cajita Sweet',
      description: 'Un detalle pequeño, lleno de dulzura.',
      itemsIncluded: ['Mini bizcocho', 'Galletas decoradas', 'Bombones'],
      options: [{ name: 'Bizcocho', choices: ['Tradicional', 'Beso de ángel'] }],
      price: 1850,
      imageUrl: null,
      isAvailable: true,
    },
    {
      id: '22222222-2222-4222-8222-000000000004',
      categoryId: '11111111-1111-4111-8111-000000000003',
      name: 'Ramo de 24 rosas importadas',
      description: 'Añádelo a tu bandeja o pídelo solo.',
      itemsIncluded: ['24 rosas importadas', 'Envoltura decorativa'],
      options: [],
      price: 4450,
      imageUrl: null,
      isAvailable: true,
    },
  ],
  settings: {
    whatsappNumber: '18090000000',
    minAdvanceDays: 3,
    bankAccounts: [
      { bank: 'Banco Popular', accountType: 'Ahorros', accountNumber: '000-000000-0', holder: 'Sweet Point' },
      { bank: 'BHD', accountType: 'Ahorros', accountNumber: '000-000000-0', holder: 'Sweet Point' },
      { bank: 'Banreservas', accountType: 'Ahorros', accountNumber: '000-000000-0', holder: 'Sweet Point' },
    ],
    deliveryZoneNote:
      'Delivery incluido en las bandejas para zonas cercanas al Millón (Santo Domingo).',
  },
};

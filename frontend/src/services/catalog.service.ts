import type {
  BankAccount,
  CatalogData,
  Category,
  CategoryRow,
  Json,
  Product,
  ProductOption,
  ProductRow,
  StoreSettings,
  StoreSettingsRow,
} from '../types/index.ts';
import { demoCatalog } from './demo-catalog.ts';
import { getSupabaseClient } from './supabase.ts';

type JsonObject = { [key: string]: Json | undefined };

function isJsonObject(value: Json | undefined): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(obj: JsonObject, key: string): string | null {
  const value = obj[key];
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

function parseOptions(value: Json): ProductOption[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry): ProductOption[] => {
    if (!isJsonObject(entry)) return [];
    const name = readString(entry, 'name');
    const rawChoices = entry['choices'];
    if (name === null || !Array.isArray(rawChoices)) return [];
    const choices = rawChoices.filter((c): c is string => typeof c === 'string' && c.length > 0);
    return choices.length > 0 ? [{ name, choices }] : [];
  });
}

function parseBankAccounts(value: Json): BankAccount[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry): BankAccount[] => {
    if (!isJsonObject(entry)) return [];
    const bank = readString(entry, 'bank');
    const accountNumber = readString(entry, 'account_number');
    if (bank === null || accountNumber === null) return [];
    return [
      {
        bank,
        accountNumber,
        accountType: readString(entry, 'account_type') ?? '',
        holder: readString(entry, 'holder') ?? '',
      },
    ];
  });
}

function mapCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    includesDelivery: row.includes_delivery,
    defaultInclusions: row.default_inclusions,
    displayOrder: row.display_order,
  };
}

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    categoryId: row.category_id,
    name: row.name,
    description: row.description,
    itemsIncluded: row.items_included,
    options: parseOptions(row.options),
    price: Number(row.price),
    imageUrl: row.image_url,
    isAvailable: row.is_available,
  };
}

function mapSettings(row: StoreSettingsRow): StoreSettings {
  return {
    whatsappNumber: row.whatsapp_number,
    minAdvanceDays: row.min_advance_days,
    bankAccounts: parseBankAccounts(row.bank_accounts),
    deliveryZoneNote: row.delivery_zone_note,
    profileImageUrl: row.profile_image_url ?? null,
    tagline: row.tagline ?? null,
  };
}

/**
 * Obtiene categorías, productos disponibles y configuración de la tienda.
 * Si Supabase no está configurado en `.env`, devuelve el catálogo demo.
 */
export async function fetchCatalog(): Promise<CatalogData> {
  const client = getSupabaseClient();
  if (client === null) {
    return demoCatalog;
  }

  const [categoriesRes, productsRes, settingsRes] = await Promise.all([
    client
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true })
      .order('name', { ascending: true }),
    client.from('products').select('*').eq('is_available', true).order('price', { ascending: true }),
    client.from('store_settings').select('*').eq('id', 1).maybeSingle(),
  ]);

  const error = categoriesRes.error ?? productsRes.error ?? settingsRes.error;
  if (error !== null) {
    throw new Error(`No se pudo cargar el catálogo: ${error.message}`);
  }

  return {
    source: 'supabase',
    categories: (categoriesRes.data ?? []).map(mapCategory),
    products: (productsRes.data ?? []).map(mapProduct),
    settings: settingsRes.data === null ? null : mapSettings(settingsRes.data),
  };
}

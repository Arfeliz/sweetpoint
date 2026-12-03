import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import type {
  BankAccount,
  Category,
  CategoryRow,
  Json,
  Product,
  ProductOption,
  ProductRow,
  StoreSettings,
  StoreSettingsRow,
} from '../types/index.ts';
import { getSupabaseClient } from './supabase.ts';

const PRODUCT_IMAGES_BUCKET = 'product-images';
const PUBLIC_BUCKET_MARKER = `/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/`;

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

function requireClient() {
  const client = getSupabaseClient();
  if (client === null) {
    throw new Error('Supabase no está configurado en frontend/.env.');
  }
  return client;
}

export function isAdminUser(user: User | null | undefined): boolean {
  if (user === null || user === undefined) return false;
  const role: unknown = user.app_metadata['role'];
  return role === 'admin';
}

export async function getCurrentSession(): Promise<Session | null> {
  const client = getSupabaseClient();
  if (client === null) return null;
  const { data, error } = await client.auth.getSession();
  if (error !== null) {
    throw new Error(`No se pudo verificar la sesión: ${error.message}`);
  }
  return data.session;
}

export function subscribeAuthState(
  callback: (event: AuthChangeEvent, session: Session | null) => void,
): () => void {
  const client = getSupabaseClient();
  if (client === null) {
    return () => undefined;
  }
  const {
    data: { subscription },
  } = client.auth.onAuthStateChange(callback);
  return () => subscription.unsubscribe();
}

export async function signInWithEmail(email: string, password: string): Promise<Session> {
  const client = requireClient();
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error !== null || data.session === null) {
    throw new Error(error?.message ?? 'Credenciales inválidas.');
  }
  return data.session;
}

export async function signOutAdmin(): Promise<void> {
  const client = requireClient();
  const { error } = await client.auth.signOut();
  if (error !== null) {
    throw new Error(`No se pudo cerrar sesión: ${error.message}`);
  }
}

export interface AdminCatalogData {
  categories: Category[];
  products: Product[];
  settings: StoreSettings | null;
}

export async function fetchAdminCatalog(): Promise<AdminCatalogData> {
  const client = requireClient();
  const [categoriesRes, productsRes, settingsRes] = await Promise.all([
    client
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true })
      .order('name', { ascending: true }),
    client.from('products').select('*').order('created_at', { ascending: false }),
    client.from('store_settings').select('*').eq('id', 1).maybeSingle(),
  ]);

  const error = categoriesRes.error ?? productsRes.error ?? settingsRes.error;
  if (error !== null) {
    throw new Error(`No se pudo cargar el panel: ${error.message}`);
  }

  return {
    categories: (categoriesRes.data ?? []).map(mapCategory),
    products: (productsRes.data ?? []).map(mapProduct),
    settings: settingsRes.data === null ? null : mapSettings(settingsRes.data),
  };
}

export interface ProductPayload {
  categoryId: string;
  name: string;
  description: string | null;
  itemsIncluded: string[];
  options: ProductOption[];
  price: number;
  imageUrl: string | null;
  isAvailable: boolean;
}

function optionsToJson(options: ProductOption[]): Json {
  return options.map((opt) => ({ name: opt.name, choices: opt.choices }));
}

function bankAccountsToJson(accounts: BankAccount[]): Json {
  return accounts.map((acc) => ({
    bank: acc.bank,
    account_type: acc.accountType,
    account_number: acc.accountNumber,
    holder: acc.holder,
  }));
}

export function extractStoragePath(imageUrl: string | null): string | null {
  if (imageUrl === null) return null;
  const markerIndex = imageUrl.indexOf(PUBLIC_BUCKET_MARKER);
  if (markerIndex === -1) return null;
  const rawPath = imageUrl.slice(markerIndex + PUBLIC_BUCKET_MARKER.length);
  const cleanPath = rawPath.split('?')[0] ?? '';
  return cleanPath.length > 0 ? decodeURIComponent(cleanPath) : null;
}

export type ImageFolder = 'products' | 'branding';

export async function uploadProductImage(file: File, folder: ImageFolder = 'products'): Promise<string> {
  const client = requireClient();
  const extension = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const fileName = `${Date.now()}-${crypto.randomUUID()}.${extension}`;
  const path = `${folder}/${fileName}`;

  const { error } = await client.storage.from(PRODUCT_IMAGES_BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error !== null) {
    throw new Error(`Error al subir la imagen: ${error.message}`);
  }

  const { data } = client.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

export async function removeStorageImage(imageUrl: string | null): Promise<void> {
  const path = extractStoragePath(imageUrl);
  if (path === null) return;
  const client = requireClient();
  const { error } = await client.storage.from(PRODUCT_IMAGES_BUCKET).remove([path]);
  if (error !== null) {
    console.warn(`No se pudo eliminar la imagen anterior (${path}): ${error.message}`);
  }
}

export async function createProduct(payload: ProductPayload): Promise<Product> {
  const client = requireClient();
  const { data, error } = await client
    .from('products')
    .insert({
      category_id: payload.categoryId,
      name: payload.name,
      description: payload.description,
      items_included: payload.itemsIncluded,
      options: optionsToJson(payload.options),
      price: payload.price,
      image_url: payload.imageUrl,
      is_available: payload.isAvailable,
    })
    .select('*')
    .single();

  if (error !== null || data === null) {
    throw new Error(`No se pudo crear el producto: ${error?.message ?? 'Sin respuesta'}`);
  }
  return mapProduct(data);
}

export async function updateProduct(
  id: string,
  payload: ProductPayload,
  previousImageUrl: string | null,
): Promise<Product> {
  const client = requireClient();
  const { data, error } = await client
    .from('products')
    .update({
      category_id: payload.categoryId,
      name: payload.name,
      description: payload.description,
      items_included: payload.itemsIncluded,
      options: optionsToJson(payload.options),
      price: payload.price,
      image_url: payload.imageUrl,
      is_available: payload.isAvailable,
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error !== null || data === null) {
    throw new Error(`No se pudo actualizar el producto: ${error?.message ?? 'Sin respuesta'}`);
  }

  if (previousImageUrl !== null && previousImageUrl !== payload.imageUrl) {
    await removeStorageImage(previousImageUrl);
  }

  return mapProduct(data);
}

export async function toggleProductAvailability(id: string, isAvailable: boolean): Promise<Product> {
  const client = requireClient();
  const { data, error } = await client
    .from('products')
    .update({ is_available: isAvailable })
    .eq('id', id)
    .select('*')
    .single();

  if (error !== null || data === null) {
    throw new Error(`No se pudo cambiar la disponibilidad: ${error?.message ?? 'Sin respuesta'}`);
  }
  return mapProduct(data);
}

export async function deleteProduct(product: Product): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('products').delete().eq('id', product.id);
  if (error !== null) {
    throw new Error(`No se pudo eliminar el producto: ${error.message}`);
  }
  if (product.imageUrl !== null) {
    await removeStorageImage(product.imageUrl);
  }
}

export interface CategoryPayload {
  name: string;
  slug: string;
  includesDelivery: boolean;
  defaultInclusions: string | null;
  displayOrder: number;
}

export function slugifyCategory(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function createCategory(payload: CategoryPayload): Promise<Category> {
  const client = requireClient();
  const { data, error } = await client
    .from('categories')
    .insert({
      name: payload.name,
      slug: payload.slug,
      includes_delivery: payload.includesDelivery,
      default_inclusions: payload.defaultInclusions,
      display_order: payload.displayOrder,
    })
    .select('*')
    .single();

  if (error !== null || data === null) {
    if (error?.code === '23505') {
      throw new Error(`Ya existe una categoría con el slug "${payload.slug}".`);
    }
    throw new Error(`No se pudo crear la categoría: ${error?.message ?? 'Sin respuesta'}`);
  }

  return mapCategory(data);
}

export async function updateCategory(id: string, payload: CategoryPayload): Promise<Category> {
  const client = requireClient();
  const { data, error } = await client
    .from('categories')
    .update({
      name: payload.name,
      slug: payload.slug,
      includes_delivery: payload.includesDelivery,
      default_inclusions: payload.defaultInclusions,
      display_order: payload.displayOrder,
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error !== null || data === null) {
    if (error?.code === '23505') {
      throw new Error(`Ya existe otra categoría con el slug "${payload.slug}".`);
    }
    throw new Error(`No se pudo actualizar la categoría: ${error?.message ?? 'Sin respuesta'}`);
  }

  return mapCategory(data);
}

export async function reorderCategories(orderedIds: string[]): Promise<Category[]> {
  const client = requireClient();
  const results = await Promise.all(
    orderedIds.map((id, index) =>
      client
        .from('categories')
        .update({ display_order: index + 1 })
        .eq('id', id),
    ),
  );

  const failed = results.find((res) => res.error !== null);
  if (failed?.error != null) {
    throw new Error(`No se pudo actualizar el orden: ${failed.error.message}`);
  }

  const { data, error } = await client
    .from('categories')
    .select('*')
    .order('display_order', { ascending: true })
    .order('name', { ascending: true });

  if (error !== null) {
    throw new Error(`No se pudo recargar el orden de categorías: ${error.message}`);
  }

  return (data ?? []).map(mapCategory);
}

export async function deleteCategory(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('categories').delete().eq('id', id);
  if (error !== null) {
    if (error.code === '23503') {
      throw new Error(
        'No se puede eliminar esta categoría porque tiene productos asociados. Reasigna o elimina sus productos primero.',
      );
    }
    throw new Error(`No se pudo eliminar la categoría: ${error.message}`);
  }
}

export async function saveStoreSettings(
  settings: StoreSettings,
  previousProfileImageUrl: string | null = null,
): Promise<StoreSettings> {
  const client = requireClient();
  const { data, error } = await client
    .from('store_settings')
    .upsert(
      {
        id: 1,
        whatsapp_number: settings.whatsappNumber,
        min_advance_days: settings.minAdvanceDays,
        bank_accounts: bankAccountsToJson(settings.bankAccounts),
        delivery_zone_note: settings.deliveryZoneNote,
        profile_image_url: settings.profileImageUrl,
        tagline: settings.tagline,
      },
      { onConflict: 'id' },
    )
    .select('*')
    .single();

  if (error !== null || data === null) {
    throw new Error(`No se pudo guardar la configuración: ${error?.message ?? 'Sin respuesta'}`);
  }

  // Limpia la foto anterior en Storage si fue reemplazada o quitada.
  if (previousProfileImageUrl !== null && previousProfileImageUrl !== settings.profileImageUrl) {
    await removeStorageImage(previousProfileImageUrl);
  }

  return mapSettings(data);
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  includesDelivery: boolean;
  defaultInclusions: string | null;
  displayOrder: number;
}

export interface ProductOption {
  name: string;
  choices: string[];
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  itemsIncluded: string[];
  options: ProductOption[];
  price: number;
  imageUrl: string | null;
  isAvailable: boolean;
}

export interface BankAccount {
  bank: string;
  accountType: string;
  accountNumber: string;
  holder: string;
}

export interface StoreSettings {
  whatsappNumber: string;
  minAdvanceDays: number;
  bankAccounts: BankAccount[];
  deliveryZoneNote: string | null;
  /** Foto de perfil circular de la primera vista (editable desde /admin). */
  profileImageUrl: string | null;
  /** Lema corto bajo el nombre de la tienda. */
  tagline: string | null;
}

export type CatalogSource = 'supabase' | 'demo';

export interface CatalogData {
  categories: Category[];
  products: Product[];
  settings: StoreSettings | null;
  source: CatalogSource;
}

/** Opciones elegidas por el cliente: nombre de la opción -> elección. */
export type SelectedOptions = Record<string, string>;

export interface CartItem {
  key: string;
  product: Product;
  selectedOptions: SelectedOptions;
  quantity: number;
}

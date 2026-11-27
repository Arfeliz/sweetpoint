// Tipos sincronizados con backend/supabase/migrations/20261127000100_catalog_schema.sql
// Mantener idÃ©ntico a backend/src/types/database.ts.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  includes_delivery: boolean;
  default_inclusions: string | null;
  display_order: number;
  created_at: string;
}

export interface ProductRow {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  items_included: string[];
  options: Json;
  price: number;
  image_url: string | null;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface StoreSettingsRow {
  id: number;
  whatsapp_number: string;
  min_advance_days: number;
  bank_accounts: Json;
  delivery_zone_note: string | null;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: CategoryRow;
        Insert: Omit<CategoryRow, 'id' | 'created_at' | 'includes_delivery' | 'display_order' | 'default_inclusions'> &
          Partial<Pick<CategoryRow, 'id' | 'created_at' | 'includes_delivery' | 'display_order' | 'default_inclusions'>>;
        Update: Partial<CategoryRow>;
        Relationships: [];
      };
      products: {
        Row: ProductRow;
        Insert: Omit<
          ProductRow,
          'id' | 'created_at' | 'updated_at' | 'description' | 'items_included' | 'options' | 'image_url' | 'is_available'
        > &
          Partial<
            Pick<
              ProductRow,
              'id' | 'created_at' | 'updated_at' | 'description' | 'items_included' | 'options' | 'image_url' | 'is_available'
            >
          >;
        Update: Partial<ProductRow>;
        Relationships: [
          {
            foreignKeyName: 'products_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
        ];
      };
      store_settings: {
        Row: StoreSettingsRow;
        Insert: Pick<StoreSettingsRow, 'whatsapp_number'> &
          Partial<Omit<StoreSettingsRow, 'whatsapp_number'>>;
        Update: Partial<StoreSettingsRow>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}

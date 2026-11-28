// Tipos sincronizados con backend/supabase/migrations/20261127000100_catalog_schema.sql
// Mantener idéntico a frontend/src/types/database.ts.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  includes_delivery: boolean;
  default_inclusions: string | null;
  display_order: number;
  created_at: string;
};

export type ProductRow = {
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
};

export type StoreSettingsRow = {
  id: number;
  whatsapp_number: string;
  min_advance_days: number;
  bank_accounts: Json;
  delivery_zone_note: string | null;
  profile_image_url: string | null;
  tagline: string | null;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      categories: {
        Row: CategoryRow;
        Insert: {
          id?: string;
          name: string;
          slug: string;
          includes_delivery?: boolean;
          default_inclusions?: string | null;
          display_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          includes_delivery?: boolean;
          default_inclusions?: string | null;
          display_order?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: ProductRow;
        Insert: {
          id?: string;
          category_id: string;
          name: string;
          description?: string | null;
          items_included?: string[];
          options?: Json;
          price: number;
          image_url?: string | null;
          is_available?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          category_id?: string;
          name?: string;
          description?: string | null;
          items_included?: string[];
          options?: Json;
          price?: number;
          image_url?: string | null;
          is_available?: boolean;
          created_at?: string;
          updated_at?: string;
        };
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
        Insert: {
          id?: number;
          whatsapp_number: string;
          min_advance_days?: number;
          bank_accounts?: Json;
          delivery_zone_note?: string | null;
          profile_image_url?: string | null;
          tagline?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: number;
          whatsapp_number?: string;
          min_advance_days?: number;
          bank_accounts?: Json;
          delivery_zone_note?: string | null;
          profile_image_url?: string | null;
          tagline?: string | null;
          updated_at?: string;
        };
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
};

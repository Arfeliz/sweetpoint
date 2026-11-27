import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/index.ts';
import { getFrontendEnv, isSupabaseConfigured } from './env.ts';

let cachedClient: SupabaseClient<Database> | null = null;

export function getSupabaseClient(): SupabaseClient<Database> | null {
  if (cachedClient !== null) {
    return cachedClient;
  }

  const env = getFrontendEnv();
  if (!isSupabaseConfigured(env) || env.supabaseUrl === null || env.supabaseAnonKey === null) {
    return null;
  }

  cachedClient = createClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });

  return cachedClient;
}

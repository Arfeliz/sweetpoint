import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { EnvConfig } from '../config/env.js';
import type { Database } from '../types/database.js';

export function createSupabaseAnonClient(
  env: EnvConfig,
): SupabaseClient<Database> | null {
  if (env.SUPABASE_URL === undefined || env.SUPABASE_ANON_KEY === undefined) {
    return null;
  }

  return createClient<Database>(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function createSupabaseAdminClient(
  env: EnvConfig,
): SupabaseClient<Database> | null {
  if (env.SUPABASE_URL === undefined || env.SUPABASE_SERVICE_ROLE_KEY === undefined) {
    return null;
  }

  return createClient<Database>(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export interface FrontendEnv {
  readonly apiUrl: string;
  readonly supabaseUrl: string | null;
  readonly supabaseAnonKey: string | null;
}

function normalizeOptionalEnv(value: string | undefined): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function getFrontendEnv(): FrontendEnv {
  const apiUrl =
    normalizeOptionalEnv(import.meta.env.VITE_API_URL) ?? 'http://localhost:4000';
  const supabaseUrl = normalizeOptionalEnv(import.meta.env.VITE_SUPABASE_URL);
  const supabaseAnonKey = normalizeOptionalEnv(
    import.meta.env.VITE_SUPABASE_ANON_KEY,
  );

  return {
    apiUrl,
    supabaseUrl,
    supabaseAnonKey,
  };
}

export function isSupabaseConfigured(env: FrontendEnv = getFrontendEnv()): boolean {
  return env.supabaseUrl !== null && env.supabaseAnonKey !== null;
}

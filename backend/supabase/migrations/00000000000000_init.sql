-- Baseline idempotent initialization for Sweet Point local Supabase.
-- Catalog tables, storage buckets, and RLS policies will be added in the schema phase.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

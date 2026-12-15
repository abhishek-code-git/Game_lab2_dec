declare namespace NodeJS {
  interface ProcessEnv {
    NEXT_PUBLIC_SUPABASE_URL?: string;
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
    SUPABASE_SERVICE_ROLE_KEY?: string;
    ENABLE_DEMO_SEED?: string;
    DEMO_SEED_PASSWORD?: string;
    DATABASE_URL?: string;
  }
}

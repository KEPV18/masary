// Supabase config — will be filled when project is created
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Feature flags
export const AUTH_ENABLED = !!SUPABASE_URL;

// Pricing
export const PLANS = {
  free: { name: 'مجاني', price: 0, max_wallets: 2, max_expenses: 50, analytics: false },
  pro: { name: 'برو', price: 30, max_wallets: 20, max_expenses: -1, analytics: true },
} as const;

export type PlanKey = keyof typeof PLANS;
import { createClient } from '@supabase/supabase-js';

// Yeh function baqi saari files ke liye zaroori hai
export function getSupabase() {
  return createClient(
    'https://smartshop-proxy.onlineshopping.workers.dev',
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}

// Yeh line bhi rehne dein taake koi aur file error na de
export const supabase = getSupabase();
 
 

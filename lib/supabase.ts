import { createClient } from '@supabase/supabase-js';

export function getSupabase() {
  return createClient(
    'https://smartshop.onlineshopping.workers.dev/api/proxy',
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}

export const supabase = getSupabase();

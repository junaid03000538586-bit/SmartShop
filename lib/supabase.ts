import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  'https://smartshop-proxy.onlineshopping.workers.dev', // Naya URL
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

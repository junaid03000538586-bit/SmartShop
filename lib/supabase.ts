import { createClient } from '@supabase/supabase-js';

export function getSupabase() {
  return createClient(
    'https://jtvhfplaylsxyqumuihy.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}

export const supabase = getSupabase();

import { createClient } from '@supabase/supabase-js';

const safeLock = async (name: string, acquireTimeout: number, fn: () => Promise<any>) => {
  let timeout: any;
  const lock = new Promise((resolve) => {
    timeout = setTimeout(() => {
      console.warn('Auth lock timed out, proceeding anyway');
      resolve(true);
    }, 4000);
  });
  try {
    const result = await Promise.race([fn(), lock]);
    return result;
  } finally {
    clearTimeout(timeout);
  }
};

export const supabase = createClient(
  'https://smartshop-proxy.onlineshopping.workers.dev',
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  {
    auth: {
      lock: safeLock
    },
    global: {
      headers: {
        'x-client-info': 'SmartShop-Proxy'
      }
    }
  }
);

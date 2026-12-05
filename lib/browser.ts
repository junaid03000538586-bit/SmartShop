import { createClient } from "@supabase/supabase-js";

async function safeLock<R>(name: string, _acquireTimeout: number, fn: () => Promise<R>): Promise<R> {
  const locks = typeof navigator !== "undefined" ? (navigator as unknown as { locks?: any }).locks : undefined;
  if (!locks || typeof AbortController === "undefined") return fn();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4000);
  let acquired = false;
  try {
    return await locks.request(name, { signal: ctrl.signal }, async () => {
      acquired = true;
      clearTimeout(timer);
      return fn();
    });
  } catch (e) {
    if (!acquired && e instanceof Error && e.name === "AbortError") return fn();
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  { auth: { lock: safeLock } }
);

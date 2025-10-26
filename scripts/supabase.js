import { CONFIG } from './config.js';

let supabase;
export function initSupabase() {
  if (supabase) return supabase;
  const SUPABASE_URL = CONFIG.SUPABASE_URL;
  const SUPABASE_ANON_KEY = CONFIG.SUPABASE_ANON_KEY;

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.warn('Supabase config não preenchida em scripts/config.js');
  }

  if (window && window.supabase && typeof window.supabase.createClient === 'function') {
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return supabase;
  }

  try {
    return (async () => {
      const m = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/esm/index.js');
      supabase = m.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      return supabase;
    })();
  } catch (err) {
    console.error('initSupabase: não foi possível carregar supabase via ESM', err);
    return null;
  }
}

export function getSupabase() {
  if (!supabase) return initSupabase();
  return supabase;
}

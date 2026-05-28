/* ==========================================================
   SUPABASE CLIENT - Configuración inicial
   ========================================================== */
const SUPABASE_URL = 'https://maqkedekpvqmniuiqpoj.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_-pxqtDwb6alVWlc7eLPWSQ_bd2IAQtJ';

let supabaseClient = null;

function initSupabase() {
  if (typeof supabase === 'undefined') {
    console.warn('Supabase SDK not loaded');
    return null;
  }
  supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  });
  return supabaseClient;
}

function getSupabase() {
  if (!supabaseClient) {
    return initSupabase();
  }
  return supabaseClient;
}

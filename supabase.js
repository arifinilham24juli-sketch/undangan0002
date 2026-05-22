/* ================================================================
   supabase.js — Konfigurasi & Helper Supabase
   Ganti SUPABASE_URL dan SUPABASE_ANON_KEY setelah membuat project Supabase
================================================================ */

// ── KONFIGURASI ──────────────────────────────────────────────────
// Langkah:
// 1. Buat akun di https://supabase.com
// 2. Buat project baru
// 3. Masuk ke Settings > API
// 4. Salin "Project URL" dan "anon public" key ke bawah ini
const SUPABASE_URL      = 'https://YOUR_PROJECT_ID.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY_HERE';

// ── INISIALISASI CLIENT ──────────────────────────────────────────
// Menggunakan Supabase JS v2 yang dimuat via CDN di index.html
let supabaseClient = null;

function initSupabase() {
  try {
    if (typeof supabase === 'undefined') {
      console.warn('[Supabase] Library belum dimuat. Fitur ucapan tidak tersedia.');
      return false;
    }
    if (SUPABASE_URL === 'https://YOUR_PROJECT_ID.supabase.co') {
      console.warn('[Supabase] Credentials belum dikonfigurasi. Edit supabase.js.');
      return false;
    }
    supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('[Supabase] Client berhasil diinisialisasi.');
    return true;
  } catch (err) {
    console.error('[Supabase] Gagal inisialisasi:', err);
    return false;
  }
}

// ── HELPER: SIMPAN UCAPAN ────────────────────────────────────────
async function saveWish({ name, message, attendance }) {
  if (!supabaseClient) return { error: 'Supabase belum dikonfigurasi' };
  const { data, error } = await supabaseClient
    .from('wishes')
    .insert([{ name, message, attendance }])
    .select();
  return { data, error };
}

// ── HELPER: AMBIL UCAPAN ─────────────────────────────────────────
async function fetchWishes() {
  if (!supabaseClient) return { data: null, error: 'Supabase belum dikonfigurasi' };
  const { data, error } = await supabaseClient
    .from('wishes')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);
  return { data, error };
}

// ── HELPER: SUBSCRIBE REALTIME ───────────────────────────────────
function subscribeWishes(callback) {
  if (!supabaseClient) return null;
  return supabaseClient
    .channel('wishes-realtime')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'wishes' }, (payload) => {
      callback(payload.new);
    })
    .subscribe();
}

// ── SQL SETUP (untuk referensi) ──────────────────────────────────
/*
  Jalankan SQL berikut di Supabase Dashboard > SQL Editor:

  -- Buat tabel
  CREATE TABLE wishes (
    id          BIGSERIAL PRIMARY KEY,
    name        TEXT NOT NULL,
    message     TEXT NOT NULL,
    attendance  TEXT DEFAULT 'Hadir',
    created_at  TIMESTAMPTZ DEFAULT NOW()
  );

  -- Aktifkan Row Level Security
  ALTER TABLE wishes ENABLE ROW LEVEL SECURITY;

  -- Izinkan semua orang membaca
  CREATE POLICY "Anyone can read wishes"
    ON wishes FOR SELECT USING (true);

  -- Izinkan semua orang menulis
  CREATE POLICY "Anyone can insert wishes"
    ON wishes FOR INSERT WITH CHECK (true);
*/

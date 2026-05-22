# Undangan Pernikahan Digital — Nanang & Endang
## 29 Juli 2026

Website undangan pernikahan digital untuk **Hengky Nanang Kurniawan** & **Endang Sri Lestari**.

## 🚀 Cara Menjalankan Lokal

Buka di browser via Laragon:
```
http://localhost/undangan0002/
```

Test dengan nama tamu:
```
http://localhost/undangan0002/?to=Bapak+Suyanto
```

## 📂 Struktur File

```
undangan0002/
├── index.html      # Halaman utama
├── style.css       # Styling & animasi
├── script.js       # Logic (countdown, music, RSVP)
├── supabase.js     # Konfigurasi database Supabase
├── vercel.json     # Config deployment Vercel
├── .gitignore
├── README.md
└── assets/
    ├── flower_corner.png   # Ornamen bunga
    └── couple.png          # Foto mempelai (ganti dengan foto asli)
```

## ⚙️ Setup Supabase

1. Buat akun di [supabase.com](https://supabase.com)
2. Buat project baru
3. Masuk ke **SQL Editor**, jalankan:

```sql
CREATE TABLE wishes (
  id          BIGSERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  message     TEXT NOT NULL,
  attendance  TEXT DEFAULT 'Hadir',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE wishes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read wishes" ON wishes FOR SELECT USING (true);
CREATE POLICY "Anyone can insert wishes" ON wishes FOR INSERT WITH CHECK (true);
```

4. Buka **Settings > API**, salin `Project URL` dan `anon public` key
5. Edit `supabase.js`, ganti:
   - `YOUR_PROJECT_ID` → Project URL Anda
   - `YOUR_ANON_KEY_HERE` → Anon key Anda

## 🌐 Deploy ke Vercel

1. Push ke GitHub (sudah ada `.gitignore`)
2. Buka [vercel.com](https://vercel.com) > Import Repository
3. Framework: **Other** (Static Site)
4. Root directory: `./`
5. Klik Deploy

## 📸 Ganti Foto

Ganti file `assets/couple.png` dengan foto mempelai asli.
Untuk foto individual mempelai, tambahkan:
- `assets/nanang.jpg` — foto mempelai pria
- `assets/endang.jpg` — foto mempelai wanita

## 🎵 Background Music

Ganti URL musik di `index.html`:
```html
<source src="assets/music.mp3" type="audio/mpeg" />
```
Atau letakkan file MP3 di folder `assets/`.

## 🗺️ Google Maps

Update link Google Maps di `index.html` dengan URL Maps yang benar untuk lokasi resepsi.

---
Made with ♥ — 2026

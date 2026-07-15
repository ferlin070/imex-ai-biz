# Dokumentasi Pembuatan Sistem IMEX 2026

Dokumen ini menjelaskan langkah-langkah teknis dalam membangun sistem penilaian **IMEX 2026 (Innovation & Multimedia Exhibition)** untuk TVETMARA Besut.

## 1. Pendahuluan
Sistem IMEX 2026 adalah platform berbasis web yang digunakan untuk mengelola penilaian proyek inovasi oleh para juri (panel). Sistem ini mencakup input nilai, perhitungan otomatis, dashboard peringkat real-time, dan fitur ekspor laporan.

## 2. Tech Stack
- **Frontend**: Next.js 15+ (App Router), React 19.
- **Styling**: Tailwind CSS 4 (Modern utility-first CSS).
- **Database & Backend**: Supabase (PostgreSQL, Real-time subscriptions).
- **State Management**: React Query (TanStack Query).
- **Animations**: Framer Motion.
- **Icons**: Lucide React.
- **Modals/Alerts**: SweetAlert2.

---

## 3. Persiapan Lingkungan (Setup)

### A. Inisialisasi Project Next.js
Jalankan perintah berikut di terminal:
```bash
npx create-next-app@latest imex2026 --typescript --tailwind --eslint
```
Pilih opsi default (App Router, src directory).

### B. Instalasi Dependensi Tambahan
Masuk ke direktori project dan instal library yang diperlukan:
```bash
npm install @supabase/supabase-js @tanstack/react-query framer-motion lucide-react sweetalert2 tailwind-merge clsx
```

### C. Konfigurasi Supabase
1. Buat project baru di [Supabase Dashboard](https://supabase.com).
2. Buat tabel `imex_records` dengan struktur berikut:
   - `id`: int8 (Primary Key)
   - `panel`: text (ID Panel Juri)
   - `nama_kumpulan`: text
   - `tajuk_projek`: text
   - `p1` s/d `p19`: int4 (Skor Persembahan)
   - `s1` s/d `s13`: int4 (Skor Semangat)
   - `i1` s/d `i12`: int4 (Skor Idea)
   - `jumlah_persembahan`: int4
   - `jumlah_semangat`: int4
   - `jumlah_idea`: int4
   - `jumlah_keseluruhan`: int4
   - `peratus`: float8
   - `created_at`: timestamptz (default: now())

---

## 4. Struktur Folder & File Utama

### A. Konfigurasi Lib (`src/lib/`)
- `supabase.ts`: Inisialisasi client Supabase.
- `types.ts`: Definisi interface TypeScript untuk data IMEX.
- `constants.ts`: Daftar nama juri, daftar project, dan kriteria penilaian.

### B. Komponen UI (`src/components/`)
- `Navbar.tsx`: Navigasi utama.
- `ScoreInput.tsx`: Input field untuk nilai 1-5.
- `RankingTable.tsx`: Tabel tampilan peringkat.

---

## 5. Implementasi Fitur Utama

### A. Form Penilaian (Panel Juri)
Lokasi: `src/app/panel/[id]/page.tsx`
- Menggunakan state untuk melacak input dari juri.
- Melakukan kalkulasi otomatis `jumlah_keseluruhan` dan `peratus` setiap kali nilai berubah.
- Mengirim data ke tabel `imex_records` menggunakan Supabase client.

### B. Dashboard Ranking (Real-time)
Lokasi: `src/app/ranking/page.tsx`
- Mengambil data dari Supabase menggunakan React Query.
- Melakukan grouping berdasarkan `tajuk_projek` dan menghitung **rata-rata (Average)** dari semua panel yang telah menilai.
- Mengaktifkan fitur **Real-time Refresh** menggunakan `useEffect` yang melakukan refetch data secara berkala (misal: setiap 30 detik).

### C. Branding & UI Premium
- Menggunakan **Tailwind CSS 4** untuk desain modern dengan Glassmorphism effect.
- Animasi transisi antar halaman dan elemen list menggunakan **Framer Motion**.
- Skema warna disesuaikan dengan identitas IMEX TVETMARA (Gradasi biru, emas, dan putih).

---

## 6. Fitur Ekspor & Cetak
Sistem mendukung pencetakan laporan langsung dari browser:
- Menggunakan CSS Media Query `@media print` untuk merapikan tampilan saat dicetak.
- Menyediakan tombol "Cetak PDF" yang memicu fungsi `window.print()`.

## 7. Deployment
Project ini siap di-deploy ke **Vercel**:
1. Push kode ke GitHub.
2. Hubungkan repository ke Vercel.
3. Tambahkan Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 8. Pemeliharaan (Maintenance)
Untuk mengubah daftar juri atau daftar project, cukup edit file `src/lib/constants.ts`. Perubahan akan langsung tercermin di seluruh aplikasi.

---
**Dibuat oleh Antigravity AI**
*Update Terakhir: 10 Mei 2026*

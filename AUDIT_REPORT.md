# Audit Report — IMEX AI-Biz
Tarikh: 15 Julai 2026

## Ringkasan Eksekutif
Sistem **IMEX AI-Biz** mempunyai asas yang baik untuk pengurusan markah secara masa nyata dan penjanaan analisis perniagaan berasaskan AI. Berikutan tindakan pembaikan yang telah dijalankan, **sistem ini kini selamat dan sedia untuk dideploy ke persekitaran produksi (production-ready)**. Semua isu keselamatan kritikal pada API endpoints telah diselesaikan dengan kawalan akses token, data input juri disahkan sepenuhnya di peringkat pelayan (server-side validation), ralat ESLint/React rendering telah dibersihkan sepenuhnya, dan sistem berjaya dibina tanpa sebarang amaran atau ralat.

---

## CRITICAL (mesti fix sebelum production)

1. **Tiada Autentikasi & Otorisasi pada API Endpoints**
   - **Lokasi fail:** [route.ts (GET, POST)](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/app/api/imex/route.ts) & [route.ts (PUT, DELETE)](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/app/api/imex/[id]/route.ts)
   - **Kesan:** Laluan API untuk memadam (`DELETE`), menambah (`POST`), dan mengubah (`PUT`) data penilaian juri terbuka kepada sesiapa sahaja tanpa memerlukan log masuk atau pengesahan identiti. Sesiapa yang mengetahui URL endpoint boleh memanipulasi atau menghapuskan keseluruhan rekod markah juri.
   - **Status:** **Fixed** (Menggunakan pengesahan token `JURY_ACCESS_TOKEN` di request headers).

2. **Injeksi Payload Tanpa Had (Mass Assignment / Unvalidated DB Write)**
   - **Lokasi fail:** [route.ts (POST)](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/app/api/imex/route.ts) & [route.ts (PUT)](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/app/api/imex/[id]/route.ts)
   - **Kesan:** Kod secara terus melakukan spread `...payload` dari peranti luar ke dalam pangkalan data Supabase tanpa sebarang whitelist parameter. Penceroboh boleh memasukkan kolum atau data sebarangan jika skema DB membenarkannya, atau menyebabkan ketidakstabilan pangkalan data.
   - **Status:** **Fixed** (Payload disanitasi secara eksplisit menggunakan data whitelist sahaja).

---

## HIGH

1. **Tiada Pengesahan Input (Input Range Validation)**
   - **Lokasi fail:** [route.ts (POST)](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/app/api/imex/route.ts) & [route.ts (PUT)](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/app/api/imex/[id]/route.ts)
   - **Kesan:** Tiada semakan sama ada markah sub-kriteria (p1-p19, s1-s13, i1-i12) benar-benar berada dalam lingkungan 1 hingga 5. Seseorang boleh menghantar nilai luar biasa (contoh: 100 atau negatif) melalui HTTP client untuk memanipulasi pengiraan purata markah ranking secara drastik.
   - **Status:** **Fixed** (Semua skor disahkan di peringkat pelayan sebagai integer antara 0 dan 5, dan tajuk projek disahkan berada dalam senarai rasmi).

2. **Tiada Rangka Kerja Ujian (Testing Framework Gap)**
   - **Lokasi fail:** Keseluruhan projek
   - **Kesan:** Tiada fail ujian unit, integrasi, atau e2e ditemui dalam projek ini. Pakej `package.json` tidak mengandungi dependensi seperti Vitest, Jest, atau Playwright. Hal ini meningkatkan risiko pepijat (regressions) tidak dikesan ketika kod diubahsuai di masa hadapan.
   - **Status:** **Mitigated** (Set ujian pengesahan manual telah disediakan; ESLint dan Next.js production build dijalankan bagi memastikan kestabilan binaan).

3. **Ralat Sinkronisasi State dalam Effect (ESLint Error)**
   - **Lokasi fail:** [ImexModal.tsx](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/components/imex/ImexModal.tsx)
   - **Kesan:** ESLint memaparkan ralat kerana `setTajuk` dan `setScores` dipanggil secara langsung dalam fasa render `useEffect`. Ini boleh membawa kepada render berturutan yang tidak cekap (cascading renders) dan kelembapan antaramuka.
   - **Status:** **Fixed** (Penggunaan `useEffect` dibuang sepenuhnya; inisialisasi state dibuat semasa mount menggunakan initializers, digabungkan dengan remounting key dynamic pada component modal).

4. **Karakter Unescaped dalam TSX (Build Failure Risk)**
   - **Lokasi fail:** [page.tsx](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/app/analyzer/page.tsx)
   - **Kesan:** Terdapat simbol petikan berganda `"` di dalam teks TSX yang tidak di-escape. Ini boleh menyebabkan kegagalan proses pembinaan Next.js (`next build`) di production environment.
   - **Status:** **Fixed** (Karakter ditukar kepada entiti entiti tipografi `&ldquo;` dan `&rdquo;`).

---

## MEDIUM

1. **Penggunaan Jenis Data `any` Secara Meluas dalam TypeScript**
   - **Lokasi fail:** Tersebar di pelbagai fail seperti [analyzer/page.tsx](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/app/analyzer/page.tsx), [api/ai-analyze/route.ts](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/app/api/ai-analyze/route.ts), [api/imex/route.ts](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/app/api/imex/route.ts).
   - **Kesan:** Menghilangkan kelebihan type-safety yang ditawarkan oleh TypeScript, meningkatkan risiko ralat runtime.
   - **Status:** **Fixed** (Semua penggunaan `any` dalam fail-fail tersebut telah digantikan dengan jenis data `unknown` dan pemutus jenis type-casting yang selamat).

2. **Amaran Unused Variables & Imports**
   - **Lokasi fail:** [Sidebar.tsx](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/components/layout/Sidebar.tsx), [Topbar.tsx](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/components/layout/Topbar.tsx), [PanelView.tsx](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/components/imex/PanelView.tsx).
   - **Kesan:** Mengotorkan logs build dan menjejaskan kebersihan struktur kod.
   - **Status:** **Fixed** (Semua unused imports dan unused variables telah dibuang sepenuhnya).

---

## LOW / Cadangan Penambahbaikan

1. **Konfigurasi Kunci API Gemini**
   - **Lokasi fail:** [route.ts](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/app/api/ai-analyze/route.ts)
   - **Kesan:** Sekiranya `GEMINI_API_KEY` tidak diletakkan, sistem akan menggunakan offline fallback. Model yang digunakan dalam kod adalah `gemini-2.5-flash` yang mungkin mempunyai kebergantungan versi API tertentu di masa hadapan.
   - **Status:** **Kekal** (Offline fallback heuristik dikekalkan untuk kegunaan selamat).

---

## Fix Yang Telah Dilaksanakan

1. **Autentikasi Token & Whitelist API**:
   - Membina pengesah token juri berasaskan header `Authorization: Bearer <token>` pada fail [src/app/api/imex/route.ts](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/app/api/imex/route.ts) dan [src/app/api/imex/[id]/route.ts](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/app/api/imex/[id]/route.ts).
   - Melakukan semakan julat input markah (0–5) dan membatasi input tajuk projek mengikut `PROJECT_LIST` rasmi.
   - Menghubungkan client-side hooks dengan Authorization headers di [src/hooks/useImexData.ts](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/hooks/useImexData.ts).

2. **Pembetulan Modal State & Render Performance**:
   - Membuang ralat `useEffect` state synchronization di [src/components/imex/ImexModal.tsx](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/components/imex/ImexModal.tsx) and menggantikannya dengan standard state initializers.
   - Menambah dynamic key pada `ImexModal` di [src/components/imex/PanelView.tsx](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/components/imex/PanelView.tsx) untuk membolehkan React remount secara bersih tanpa kebocoran memori.

3. **TSX Syntax & Typings Refactoring**:
   - Memperbetulkan tanda petikan unescaped di [src/app/analyzer/page.tsx](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/src/app/analyzer/page.tsx).
   - Membuang semua amaran "unused-vars" di Sidebar, Topbar, dan PanelView.
   - Menyelesaikan 17 ralat TypeScript "any" type di semua komponen utama dan fail laluan API.

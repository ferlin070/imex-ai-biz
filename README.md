# 🏆 IMEX AI-Biz: Sistem Penilaian Inovasi & Penganalisis Perniagaan AI

**IMEX AI-Biz** adalah platform berasaskan web modern yang dibina khusus untuk menguruskan penilaian projek inovasi secara masa nyata (real-time), serta membekalkan ciri **Penganalisis Perniagaan AI (AI Business Analyzer)** untuk membantu usahawan dan inovator TVET memulakan langkah pengkomersialan ciptaan mereka.

Projek ini dibangunkan bersempena dengan **Innovation & Multimedia Exhibition (IMEX 2026)** untuk TVETMARA Besut.

---

## 🌟 Ciri-Ciri Utama

1.  **Papan Pemarkahan Juri (Panel Juri)**: Borang pemarkahan mesra peranti mudah alih berskala 1-5 merangkumi pecahan aspek *Persembahan*, *Semangat Berpasukan*, dan *Idea Boleh Dipasarkan*.
2.  **Dashboard Kedudukan Real-Time (Ranking)**: Peringkat kedudukan automatik dipaparkan secara langsung mengikut purata markah panel juri yang dikemas kini setiap 5 saat menerusi Supabase.
3.  **Penganalisis Perniagaan AI (AI Analyzer)**:
    *   **Indeks Kebolehsanaan Perniagaan**: Penilaian kesediaan pasaran inovasi usahawan (%).
    *   **AI SWOT Matrix**: Analisis Kekuatan, Kelemahan, Peluang, dan Ancaman luaran yang disesuaikan secara khusus dengan tajuk inovasi.
    *   **Pelan Blueprint Pengkomersialan**: Cadangan langkah tindakan yang terperinci bagi aspek Teknikal, Pemasaran, dan Kewangan.
    *   **Investor Pitch Generator**: Menjana draf skrip elevator pitch 60-saat bertaraf profesional untuk pembentangan kepada agensi pembiayaan atau pelabur.
    *   **Cetak PDF Mesra Laporan**: Rekabentuk cetakan formal yang dikhaskan (Ctrl+P) untuk usahawan memfailkan laporan fizikal.

---

## 🚀 Langkah Permulaan (Getting Started)

### Prasyarat
Sediakan akaun [Supabase](https://supabase.com) dan bina jadual pangkalan data bernama `data_imex`.

### 1. Klon & Pasang Dependensi
Masuk ke folder projek dan pasang pakej yang diperlukan:
```bash
npm install
```

### 2. Tetapan Environment Variables
Bina fail `.env.local` di root direktori projek dan masukkan maklumat berikut:
```env
NEXT_PUBLIC_SUPABASE_URL=pautan_supabase_url_anda
NEXT_PUBLIC_SUPABASE_ANON_KEY=kunci_anon_supabase_anda

# Masukkan key ini untuk membolehkan enjin AI dinamik diaktifkan
GEMINI_API_KEY=kunci_api_gemini_percuma_anda
```
*(Nota: Jika `GEMINI_API_KEY` dikosongkan, sistem akan beralih kepada enjin cadangan heuristik tempatan yang selamat secara automatik).*

### 3. Jalankan Pelayan Pembangunan
Jalankan pelayan pembangunan secara lokal:
```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) melalui penyemak imbas untuk mengakses platform.

---

## 📚 Dokumentasi Lanjut
Untuk panduan penggunaan yang lengkap dan penerangan seni bina terperinci, sila rujuk fail dokumentasi utama kami:
*   👉 **[Dokumentasi IMEX AI-Biz untuk Usahawan (Bahasa Melayu)](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/DOKUMENTASI_IMEX_AI_BIZ.md)**
*   👉 **[Langkah-Langkah Pembuatan Teknikal (Developer Docs)](file:///c:/Users/KAIHARA/Desktop/imex%202026/imex2026/DOKUMENTASI_PEMBUATAN.md)**

---
**Dikuasakan oleh Antigravity AI**

# AURA Studio - AI Influencer Creator Studio

AURA Studio adalah platform sampel interaktif berbasis lokal yang dirancang untuk membantu Anda merancang, mensimulasikan, dan mengotomatiskan pembuatan konten untuk **AI Influencer** secara 100% gratis tanpa modal.

Platform ini memadukan estetika antarmuka modern **Glassmorphic Dark-Mode** di sisi depan (frontend) dengan kekuatan otomatisasi berbasis **Python** di sisi belakang (backend).

---

## 📂 Struktur Proyek

```
Ai_Influencer/
├── index.html                 # Struktur utama Dasbor Web Studio
├── style.css                  # Desain visual premium (Vanilla CSS)
├── app.js                     # Logika interaktif & Live Chat Simulator
├── README.md                  # Dokumen panduan ini
├── panduan_memulai.md         # Panduan manual penggunaan AI gratis (Leonardo, Remaker, Hedra)
└── scripts/
    ├── generate_content.py    # Skrip Python pembuat konten (Dukungan Offline & Online Gemini)
    └── persona.json           # File penyimpanan data kepribadian AI Influencer
```

---

## 🚀 Cara Menjalankan Proyek

### 1. Menjalankan Dasbor Web (Interaktif)

- Cukup buka berkas [index.html](file:///d:/AntiGravity%20Project/Ai_Influencer/index.html) menggunakan web browser Anda (klik dua kali berkas tersebut).
- Anda bisa mengedit profil di **Persona Hub**, mengobrol langsung di **Chat Lab**, atau menyusun ide postingan di **Creative Workshop**.

### 2. Menjalankan Skrip Otomatisasi Python

Buka terminal/PowerShell pada direktori proyek ini, lalu jalankan:

```powershell
python scripts/generate_content.py "Review Setup Minimalis"
```

---

## 🗺️ Langkah Selanjutnya untuk Pengembangan (Next Steps)

Untuk melangkah dari proyek contoh ini menuju peluncuran AI Influencer nyata Anda, ikuti langkah-langkah strategis di bawah ini:

### 🌟 Langkah 1: Kustomisasi Karakter Utama Anda

1.  Buka berkas `scripts/persona.json` atau gunakan form **Persona Hub** di dasbor web untuk merancang detail kepribadian AI Anda.
2.  Tentukan keunikan karakternya (apakah dia ceria, pendiam, sarkastik, penyuka kopi, pencinta gadget, atau gamer?).
3.  Simpan dan gunakan parameter ini sebagai fondasi utama konsistensi konten.

### 🔌 Langkah 2: Hubungkan dengan Gemini API (Untuk Otomatisasi Cerdas)

Untuk membuat caption dan prompt gambar yang jauh lebih pintar, tidak terbatas template, dan dinamis:

1.  Kunjungi [Google AI Studio](https://aistudio.google.com/) dan dapatkan **API Key** secara gratis menggunakan akun Google Anda.
2.  Setel API Key tersebut sebagai environment variable di komputer Anda sebelum menjalankan skrip:
    - **Windows (PowerShell):** `$env:GEMINI_API_KEY="isi_kunci_api_di_sini"`
    - **Linux/macOS:** `export GEMINI_API_KEY="isi_kunci_api_di_sini"`
    - Atau buat berkas `.env` di folder proyek dengan isi `GEMINI_API_KEY=isi_kunci_api_di_sini`.
3.  Jalankan kembali skrip `generate_content.py`. Skrip akan otomatis mendeteksi kunci tersebut dari environment variable atau berkas `.env`, lalu beralih ke mode **Gemini AI Online** jika berhasil.

### 🚀 Langkah 2.5: Deploy ke Railway (Rekomendasi)

Jika kamu ingin deploy backend Flask ini ke publik, Railway adalah pilihan termudah karena mendukung Python secara langsung.

1.  Pastikan project kamu sudah memiliki:
    - `requirements.txt`
    - `Procfile` dengan `web: gunicorn server:app`
    - `runtime.txt` dengan versi Python

2.  Daftar atau login ke [Railway](https://railway.app/).
3.  Buat project baru dan hubungkan repository GitHub kamu.
4.  Atur environment variable `GEMINI_API_KEY` di Railway Secrets.
5.  Deploy, dan Railway akan menjalankan Flask app kamu secara otomatis.

> Jangan upload file `.env` ke GitHub. Simpan kunci API hanya di Railway Secrets atau pada mesin lokal kamu.

### 🎨 Langkah 3: Produksi Gambar & Video Lip-Sync Pertama Anda

Gunakan draf prompt visual bahasa Inggris yang dihasilkan oleh dasbor web/skrip Python untuk memproduksi aset media:

1.  **Gambar:** Salin prompt gambar dari dasbor ke **Leonardo.ai** (gratis) untuk menghasilkan foto wajah AI yang ideal.
2.  **Face Swap:** Unduh model foto tubuh asli dari Pexels/Unsplash, lalu satukan dengan wajah AI Anda di **Remaker.ai** (gratis).
3.  **Suara & Animasi:** Hasilkan suara narasi di **ElevenLabs** (gratis), lalu padukan dengan foto wajah AI Anda di **Hedra.com** (gratis) untuk membuat video animasi bibir (_lip-sync_) yang hidup.
4.  _Panduan lengkap langkah ini dapat Anda baca di berkas [panduan_memulai.md](file:///d:/AntiGravity%20Project/Ai_Influencer/panduan_memulai.md)._

### 📈 Langkah 4: Publikasi & Bangun Audiens

1.  Buat akun media sosial khusus (Instagram/TikTok) dengan nama AI Influencer Anda.
2.  Gunakan modul **Visual Feed Grid Planner** di dasbor web untuk merencanakan estetika tata letak postingan Anda sebelum diunggah agar terlihat rapi.
3.  Lakukan posting secara konsisten (minimal 2-3 kali seminggu) dan gunakan gaya bicara khas AI Anda saat membalas komentar dari pengikut perdana Anda.

# 🌤️ Cuaca Indonesia AI

Aplikasi prediksi cuaca berbasis AI untuk seluruh wilayah Indonesia, ditenagai oleh Claude (Anthropic).

## Prasyarat

- [Node.js](https://nodejs.org) versi 18 ke atas
- Anthropic API Key (https://console.anthropic.com)

## Cara Menjalankan

### 1. Install dependensi

```bash
npm install
```

### 2. Konfigurasi API Key

Salin file `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

Buka file `.env` dan isi dengan API key Anda:

```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxx
```

### 3. Jalankan server

```bash
npm start
```

### 4. Buka di browser

Buka: **http://localhost:3000**

---

## Struktur Proyek

```
cuaca-indonesia/
├── server.js          ← Backend Express + Anthropic SDK
├── package.json
├── .env               ← API key (buat dari .env.example)
├── .env.example       ← Template konfigurasi
├── .gitignore
└── public/
    └── index.html     ← Frontend aplikasi
```

## Fitur

- Prediksi cuaca hari ini (suhu, kelembapan, angin, UV, peluang hujan)
- Prakiraan 5 hari ke depan
- Analisis AI khusus kondisi iklim Indonesia
- Peringatan cuaca ekstrem
- Shortcut 10 kota populer
- Antarmuka gelap bergaya langit malam

## Catatan

Data cuaca dihasilkan oleh Claude AI dan bersifat estimasi.  
Untuk prakiraan resmi gunakan: https://bmkg.go.id

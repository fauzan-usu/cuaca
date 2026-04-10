require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Validasi API Key saat startup
if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'your_api_key_here') {
  console.error('\n❌ ERROR: ANTHROPIC_API_KEY belum diset!');
  console.error('   Salin file .env.example ke .env dan isi API key Anda.\n');
  process.exit(1);
}

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ── Endpoint prediksi cuaca ──────────────────────────────────────────────────
app.post('/api/cuaca', async (req, res) => {
  const { kota } = req.body;

  if (!kota || typeof kota !== 'string' || kota.trim().length === 0) {
    return res.status(400).json({ error: 'Nama kota tidak boleh kosong.' });
  }

  const today = new Date();
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const days   = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  const dateStr = `${today.getDate()} ${months[today.getMonth()]} ${today.getFullYear()}`;

  const prompt = `Kamu adalah sistem prediksi cuaca AI untuk Indonesia. Berikan prediksi cuaca realistis untuk kota/daerah: "${kota.trim()}" di Indonesia.

Tanggal hari ini: ${dateStr}
Hari: ${days[today.getDay()]}

Respons HANYA dalam format JSON berikut, tanpa teks lain, tanpa markdown:
{
  "kota": "nama kota resmi yang benar",
  "provinsi": "nama provinsi",
  "cuaca_hari_ini": {
    "kondisi": "deskripsi cuaca singkat maks 5 kata",
    "ikon": "satu emoji cuaca",
    "suhu": angka_suhu_celsius,
    "terasa": angka_suhu_terasa_celsius,
    "kelembapan": angka_persen,
    "angin": angka_kecepatan_km_per_jam,
    "uv_index": angka_1_sampai_11,
    "peluang_hujan": angka_persen,
    "arah_angin": "N/NE/E/SE/S/SW/W/NW"
  },
  "prakiraan_5_hari": [
    {"hari": "nama hari", "ikon": "emoji", "suhu_max": angka, "suhu_min": angka, "hujan": angka_persen, "kondisi": "singkat"},
    {"hari": "nama hari", "ikon": "emoji", "suhu_max": angka, "suhu_min": angka, "hujan": angka_persen, "kondisi": "singkat"},
    {"hari": "nama hari", "ikon": "emoji", "suhu_max": angka, "suhu_min": angka, "hujan": angka_persen, "kondisi": "singkat"},
    {"hari": "nama hari", "ikon": "emoji", "suhu_max": angka, "suhu_min": angka, "hujan": angka_persen, "kondisi": "singkat"},
    {"hari": "nama hari", "ikon": "emoji", "suhu_max": angka, "suhu_min": angka, "hujan": angka_persen, "kondisi": "singkat"}
  ],
  "insight_ai": "Analisis 2-3 kalimat: iklim khas daerah, potensi cuaca ekstrem, dan rekomendasi aktivitas.",
  "peringatan": "string peringatan cuaca jika ada (kosongkan jika tidak ada peringatan)",
  "ditemukan": true
}

Jika kota tidak ditemukan di Indonesia, gunakan "ditemukan": false dan isi field lain dengan nilai default.
Data cuaca harus realistis sesuai iklim tropis Indonesia dan bulan ${months[today.getMonth()]}.`;

  try {
    const message = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = message.content.map(b => b.text || '').join('');
    const clean = raw.replace(/```json|```/g, '').trim();
    const data = JSON.parse(clean);

    res.json(data);
  } catch (err) {
    console.error('Error API Anthropic:', err.message);
    if (err.status === 401) {
      return res.status(401).json({ error: 'API key tidak valid. Periksa file .env Anda.' });
    }
    res.status(500).json({ error: 'Gagal mendapatkan prediksi cuaca. Coba lagi.' });
  }
});

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// ── Fallback ke index.html ────────────────────────────────────────────────────
app.get('*', (_, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => {
  console.log('\n╔══════════════════════════════════════════╗');
  console.log('║   🌤️  Cuaca Indonesia AI — Server aktif   ║');
  console.log('╠══════════════════════════════════════════╣');
  console.log(`║   Buka:  http://localhost:${PORT}             ║`);
  console.log('╚══════════════════════════════════════════╝\n');
});

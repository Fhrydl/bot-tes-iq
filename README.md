# Bot Tes IQ

**Bot Tes IQ** adalah proyek serverless berbasis **Vercel Functions** untuk menerima hasil tes IQ, menyimpannya ke **Supabase**, menampilkan data melalui dashboard web, dan mengirim notifikasi ke Telegram.

Proyek ini menyediakan:

- Dashboard responsif untuk melihat data hasil pengujian
- Endpoint untuk menerima hasil tes, foto, lokasi, dan informasi perangkat
- Integrasi database Supabase melalui REST API
- Notifikasi Telegram beserta foto dan lokasi
- Perintah Telegram `/start`, `/help`, `/data`, dan `/stats`
- Halaman untuk mengimpor data lama dari pesan Telegram
- Endpoint pengecekan kesehatan layanan

> **Privasi:** data yang dikumpulkan dapat mencakup nama, foto, lokasi perangkat, informasi browser/perangkat, dan hasil tes. Gunakan data ini hanya dengan persetujuan pengguna, lindungi secret serta data pribadi, dan taati hukum perlindungan data yang berlaku.

## Teknologi

- Node.js
- Vercel Serverless Functions
- Supabase REST API
- Telegram Bot API
- HTML, CSS, dan JavaScript tanpa framework frontend

Tidak ada dependency npm pihak ketiga. Paket Node.js bawaan seperti `fetch`, `Buffer`, dan `FormData` digunakan langsung oleh aplikasi.

## Struktur Proyek

```text
bot-tes-iq/
├── api/
│   ├── data.js       # Membaca data submission
│   ├── health.js     # Pemeriksaan kesehatan layanan
│   ├── import.js     # Mengimpor data lama ke database
│   ├── setup.js      # Mendaftarkan Telegram webhook
│   ├── submit.js     # Menerima dan memproses hasil tes
│   └── webhook.js    # Menangani perintah dari Telegram
├── lib/
│   ├── supabase.js   # Helper REST API Supabase
│   └── telegram.js   # Helper Telegram Bot API
├── public/
│   ├── index.html    # Dashboard data
│   └── import.html   # Halaman import data lama
├── package.json
└── vercel.json
```

## Alur Kerja

1. Pengguna membuka halaman tes yang terhubung ke endpoint `/api/submit`.
2. Nama, foto, lokasi, informasi perangkat, dan hasil kuis dikirim ke aplikasi.
3. API menyimpan atau memperbarui data pada tabel `iq_submissions` di Supabase.
4. Ringkasan hasil dikirim ke satu atau beberapa chat Telegram.
5. Foto dikirim sebagai attachment dan lokasi dikirim sebagai lokasi Telegram apabila tersedia.
6. Dashboard mengambil data melalui `/api/data`.
7. Telegram Bot menerima perintah melalui `/api/webhook`.

## Persyaratan

- Akun Vercel
- Akun Supabase
- Bot Telegram dan token bot dari `@BotFather`
- Node.js sesuai versi yang tercantum pada `package.json`
- Vercel CLI untuk menjalankan proyek secara lokal

## Variabel Lingkungan

Tambahkan variabel berikut pada proyek Vercel atau file `.env.local`:

```env
SUPABASE_URL=https://PROJECT_REF.supabase.co
SUPABASE_SERVICE_KEY=your_supabase_service_role_key
TELEGRAM_BOT_TOKEN=1234567890:your_bot_token
TELEGRAM_CHAT_IDS=7518301639,123456789
WEBHOOK_SECRET=your-long-random-secret
```

| Variabel | Wajib | Keterangan |
|---|---:|---|
| `SUPABASE_URL` | Ya | URL proyek Supabase. Dapat berupa URL proyek atau URL REST API tanpa `/rest/v1`. |
| `SUPABASE_SERVICE_KEY` | Ya | Kunci service role untuk operasi server-side. Jangan pernah mengekspos kunci ini ke browser. |
| `TELEGRAM_BOT_TOKEN` | Ya | Token bot yang diperoleh dari `@BotFather`. |
| `TELEGRAM_CHAT_IDS` | Ya | Daftar chat ID Telegram pemilik notifikasi, dipisahkan koma. |
| `WEBHOOK_SECRET` | Ya | Secret bersama untuk API, webhook Telegram, dan dashboard. |

Gunakan secret yang acak dan kuat. Nilai fallback bawaan pada kode tidak boleh dipakai di production.

## Menyiapkan Supabase

Buat tabel `iq_submissions` melalui SQL Editor Supabase. Contoh skema berikut mencakup seluruh kolom yang digunakan aplikasi:

```sql
create table if not exists public.iq_submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_name text,
  photo_base64 text,
  latitude double precision,
  longitude double precision,
  accuracy double precision,
  device_info jsonb,
  quiz_score integer,
  quiz_total integer,
  quiz_iq integer,
  quiz_category text,
  quiz_package integer,
  answers jsonb
);

create index if not exists iq_submissions_created_at_idx
  on public.iq_submissions (created_at desc);
```

Karena semua operasi dilakukan dari server menggunakan service role key, tidak wajib menggunakan anon key di frontend. Untuk keamanan, terapkan RLS atau batasi akses service role hanya pada API server.

## Instalasi Lokal

```bash
git clone https://github.com/Fhrydl/bot-tes-iq.git
cd bot-tes-iq
npm install
cp .env.example .env.local
npm run dev
```

Kalau belum membuat file `.env.example`, buat `.env.local` langsung dan isi variabel pada bagian di atas.

Vercel CLI dapat dijalankan melalui:

```bash
npx vercel dev
```

Aplikasi lokal umumnya tersedia pada `http://localhost:3000`.

## Deploy ke Vercel

```bash
npm install -g vercel
vercel login
vercel
```

Setelah berhasil deploy, tambahkan seluruh environment variable pada:

**Vercel Dashboard → Project → Settings → Environment Variables**

Kemudian deploy production:

```bash
vercel --prod
```

### Konfigurasi Fungsi

[`vercel.json`](vercel.json) mengatur setiap fungsi pada `api/*.js` dengan:

- Durasi maksimum: 30 detik
- Memory: 1024 MB

## Menyiapkan Telegram Webhook

Deploy proyek terlebih dahulu, lalu buka endpoint setup menggunakan secret yang sama:

```text
https://DOMAIN-VERCEL-ANDA/api/setup?secret=WEBHOOK_SECRET
```

Endpoint tersebut menjalankan `setWebhook` ke:

```text
https://bot-tes-iq.vercel.app/api/webhook
```

Karena URL produksi saat ini ditulis hard-coded pada `api/setup.js`, ganti nilai `PRODUCTION_URL` apabila domain aplikasi berbeda dari `https://bot-tes-iq.vercel.app`.

Telegram kemudian mengirim update ke `/api/webhook`. Sebuah update hanya akan diproses jika header Telegram berisi secret yang sama dengan `WEBHOOK_SECRET`.

## Perintah Telegram

| Perintah | Fungsi |
|---|---|
| `/start` | Menampilkan bantuan dasar |
| `/help` | Menampilkan bantuan dasar |
| `/data` | Menampilkan 10 submission terbaru |
| `/stats` | Menampilkan jumlah data, jumlah tes selesai, dan rata-rata estimasi IQ |

Telegram bot juga mengirim ringkasan hasil tes ke semua chat pada `TELEGRAM_CHAT_IDS`.

## Dokumentasi API

Semua endpoint dilayani oleh Vercel Serverless Functions.

### `GET /api/health`

Memeriksa kesehatan layanan.

Contoh respons:

```json
{
  "ok": true,
  "service": "bot-tes-iq",
  "timestamp": "2026-12-24T09:53:20.621Z"
}
```

### `POST /api/submit`

Menyimpan submission baru atau memperbarui submission yang memiliki `submissionId`.

Header:

```text
Content-Type: application/json
X-Bot-Secret: WEBHOOK_SECRET
```

Contoh body:

```json
{
  "userName": "Nama Pengguna",
  "photo": "data:image/jpeg;base64,...",
  "location": {
    "latitude": -6.200000,
    "longitude": 106.816666,
    "accuracy": 12
  },
  "deviceInfo": {
    "userAgent": "Mozilla/5.0",
    "platform": "Linux",
    "screenSize": "360x800",
    "language": "id-ID",
    "timezone": "Asia/Jakarta",
    "timestamp": "2026-12-24T09:53:20.621Z"
  },
  "quiz": {
    "score": 8,
    "total": 10,
    "iqEstimate": 120,
    "category": "Di atas rata-rata",
    "packageNumber": 1,
    "answers": []
  },
  "submissionId": null
}
```

Respons sukses:

```json
{
  "ok": true,
  "submissionId": "uuid-submission"
}
```

`photo` harus berupa data URI base64 yang valid. Endpoint hanya mengizinkan origin `https://tes-iq-online.vercel.app` untuk CORS.

### `POST /api/import`

Mengimpor satu record lama beserta foto atau lokasi opsional.

Header:

```text
Content-Type: application/json
X-Bot-Secret: WEBHOOK_SECRET
```

Contoh body:

```json
{
  "userName": "Nama Lama",
  "photo": "data:image/jpeg;base64,...",
  "createdAt": "2026-12-24T09:53:20.621Z",
  "location": {
    "latitude": -6.200000,
    "longitude": 106.816666,
    "accuracy": 12
  },
  "deviceInfo": {
    "userAgent": "Mozilla/5.0",
    "platform": "Linux",
    "screenSize": "360x800",
    "language": "id-ID",
    "timezone": "Asia/Jakarta",
    "timestamp": "2026-12-24T09:53:20.621Z"
  }
}
```

Respons sukses:

```json
{
  "ok": true,
  "id": "uuid-submission"
}
```

Halaman import tersedia di `/import.html`. Page ini dapat membaca teks Telegram lama, mengekstrak nama/lokasi/perangkat/tanggal secara otomatis, serta menerima gambar melalui clipboard, drag-and-drop, atau file picker.

### `GET /api/data`

Mengambil submission terbaru dengan otentikasi secret.

```text
GET /api/data?limit=50&secret=WEBHOOK_SECRET
```

atau:

```text
X-Bot-Secret: WEBHOOK_SECRET
```

`limit` dibatasi maksimum 200 dan default-nya 50.

### `POST /api/webhook`

Endpoint webhook Telegram. Telegram harus mengirim header:

```text
X-Telegram-Bot-Api-Secret-Token: WEBHOOK_SECRET
```

Request lain akan ditolak dengan `401`.

### `GET /api/setup`

Mendaftarkan webhook Telegram.

```text
GET /api/setup?secret=WEBHOOK_SECRET
```

Endpoint ini membutuhkan `TELEGRAM_BOT_TOKEN` yang valid dan mengembalikan respons dari Telegram.

## Dashboard

Dashboard tersedia di `/` dan halaman import tersedia di `/import.html`.

Dashboard menyimpan secret pada `localStorage` browser menggunakan key `bot_tes_iq_secret`. Gunakan komputer atau browser tepercaya karena secret disimpan di sisi klien. Jangan membagikan URL yang berisi secret kepada pihak lain.

## Keamanan dan Operasional

- Jangan commit `.env`, service role key, bot token, atau secret.
- Gunakan secret acak yang panjang pada `WEBHOOK_SECRET`.
- `SUPABASE_SERVICE_KEY` hanya boleh digunakan pada server dan jangan dimasukkan ke HTML atau JavaScript browser.
- Batasi Telegram chat ID pada daftar penerima yang tepercaya.
- Sediakan mekanisme persetujuan pengguna sebelum mengambil lokasi atau foto.
- Batasi data lama secara berkala sesuai kebijakan penyimpanan.
- Tambahkan monitoring/logging bila digunakan dalam skala produksi.
- CORS `/api/submit` saat ini terbatas pada `https://tes-iq-online.vercel.app`, sedangkan `/api/import` membolehkan origin `https://bot-tes-iq.vercel.app`.

## Troubleshooting

### 401 Unauthorized

Pastikan header `X-Bot-Secret` atau query parameter `secret` menggunakan nilai `WEBHOOK_SECRET` yang persis sama pada environment Vercel dan klien.

### Telegram webhook gagal

- Pastikan `TELEGRAM_BOT_TOKEN` benar.
- Pastikan deployment production aktif dan domain dapat diakses melalui HTTPS.
- Perbarui `PRODUCTION_URL` pada `api/setup.js` bila menggunakan domain custom.
- Jalankan ulang `/api/setup?secret=...` setelah deployment baru.

### Supabase insert gagal

- Pastikan nama tabel adalah `iq_submissions`.
- Pastikan kolom JSON dan tabel sudah dibuat sesuai skema.
- Pastikan `SUPABASE_URL` hanya berisi base URL proyek.
- Pastikan `SUPABASE_SERVICE_KEY` merupakan service role key.

### Foto tidak dikirim

- Pastikan foto adalah data URI base64 dengan format `data:image/...;base64,...`.
- Ukuran payload dapat dibatasi oleh platform; kompres foto sebelum dikirim bila perlu.
- Periksa log fungsi Vercel untuk detail respons Telegram.

## Lisensi

Repository saat ini belum mencantumkan file lisensi. Sebelum menggunakan atau mendistribusikan proyek secara umum, tambahkan lisensi yang sesuai dengan kebutuhan.
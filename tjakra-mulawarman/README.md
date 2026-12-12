# Tjakra Mulawarman — Exclusive Boarding House & Smart Living Platform (Semarang)

Platform booking kamar kost real-time dan dasbor manajemen pengelola untuk **Tjakra Mulawarman** (Jl. Mulawarman Raya, Tembalang - Banyumanik, Kota Semarang) menggunakan **Astro 4 SSR**, **Tailwind CSS**, **PostgreSQL**, dan **Prisma ORM**.

## Cara Menjalankan Proyek (Tanpa Error)

1. **Masuk ke folder hasil ekstrak:**
   ```bash
   cd tjakra-mulawarman
   ```

2. **Install dependensi (otomatis menjalankan `prisma generate`):**
   ```bash
   npm install
   ```

3. **Sesuaikan file `.env`:**
   File `.env` sudah disertakan secara default. Pastikan database PostgreSQL Anda aktif dan sesuaikan `DATABASE_URL` jika username/password PostgreSQL Anda berbeda.

4. **Sinkronisasi Tabel Database & Isi Data Awal:**
   ```bash
   npx prisma db push
   npm run db:seed
   ```

5. **Jalankan Server Development:**
   ```bash
   npm run dev
   ```
   - Website Publik: `http://localhost:4321`
   - Portal Pengelola: `http://localhost:4321/admin/login`

## Akun Default Pengelola (Hasil Seed)
- **Email**: `admin@tjakramulawarman.id`
- **Password**: `TjakraSemarang2026!`

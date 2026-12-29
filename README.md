# Ainispesialgift

React + Vite + Tailwind CSS 4 + Motion + React Router + Lucide.

## Jalankan
Butuh Node.js 20 atau lebih baru.

    npm install
    npm run dev
    npm run build

## Deploy ke Vercel
Impor folder ini. Framework: Vite, output: `dist`. `vercel.json` menjaga rute tetap bisa di-refresh.

## Mengubah data
- Produk, harga, urutan terlaris, nomor WhatsApp: `src/data/products.js`
- Foto lokal: simpan di `public/products/`, lalu isi `GALLERY`. Secara default foto dimuat dari CDN Shopee.

## Perlu dicek pemilik toko
- Kategori momen per produk ditentukan dari nama produk.
- Deskripsi masih per kategori.
- Produk 24557653666 dan 48055567547 memakai ID gambar yang sama.
- Setelah punya domain: tambahkan canonical URL.

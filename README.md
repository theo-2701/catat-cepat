# OwaWink – Money Tracker

Pencatat transaksi cepat untuk **Theo's Finance Tracker & Planner** (Google Sheet), ditemani maskot OwaWink.
Dibuat dengan React + Vite + Tailwind. Versi lama (Catat Cepat, vanilla PWA) tersimpan di branch `v1.4.0`.

Live: https://theo-2701.github.io/catat-cepat/

## Jalankan di komputer

```bash
npm install
npm run dev        # http://localhost:3000, mode demo aktif bawaan
npm run lint       # cek TypeScript
npx tsx --test src/utils/financeCore.test.ts src/utils/walletMeta.test.ts
npm run build      # hasil di dist/, dengan base /catat-cepat/
npm run preview    # buka hasil build di http://localhost:4173/catat-cepat/
```

## Deploy

Setiap push ke `main` menjalankan `.github/workflows/deploy.yml`: install, cek TypeScript, tes, build, lalu terbit ke GitHub Pages.
Di repository, **Settings → Pages → Source** harus **GitHub Actions**.

- `base` di `vite.config.ts` = `/catat-cepat/` (nama repository). Kalau nama repository berubah, ubah juga di sana.
- File di `public/` (logo bank, ikon, manifest, `sw.js`) dipanggil lewat `import.meta.env.BASE_URL`, bukan `/...`, supaya tetap jalan di sub-folder.
- Gambar di `src/assets` di-`import`, supaya ikut ter-build.

## Pasang di HP

Buka alamat live di Chrome, lalu **⋮ → Tambahkan ke layar utama**.
`public/sw.js` menyimpan aplikasi untuk dibuka offline. Worker ini memakai alamat yang sama dengan worker Catat Cepat lama, jadi HP yang sudah memasang Catat Cepat otomatis pindah ke OwaWink saat aplikasi dibuka berikutnya, dan cache lama dihapus.

## Sambungan ke Sheet

Pengaturan → tempel **URL web app (/exec)** dan **token rahasia** dari Apps Script.
Saat pertama dibuka di HP yang sebelumnya memakai Catat Cepat, URL dan token lama dipakai otomatis (localStorage satu origin).
Antrean transaksi Catat Cepat yang **belum terkirim tidak ikut pindah**: kirim dulu di versi lama sebelum pindah.

API yang dipakai sama dengan versi lama: `POST {action: 'summary' | 'add', token}` ke Apps Script (lihat `src/utils/mockApi.ts`).

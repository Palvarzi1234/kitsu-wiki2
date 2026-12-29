# Cara memasang (bisa dari browser HP)

1. Di repositori `kitsu-wiki`, pilih **Add file → Create new file**.
2. Ketik nama lengkap beserta foldernya, misalnya `.github/workflows/deploy.yml`, lalu tempel isinya. Folder dibuat otomatis.
3. Commit ke `main`. Unggah `package-lock.json` sebelum `deploy.yml`, dan `deploy.yml` paling akhir.
4. **Settings → Pages → Source: GitHub Actions**.
5. **Settings → General → Features**: aktifkan Issues dan Discussions.
6. Buat label: `anime-request`, `koreksi-metadata`, `tautan-rusak`, `usulan-wiki`.
7. Aktifkan **Private vulnerability reporting** di pengaturan keamanan.
8. Buka tab **Actions**, jalankan "Deploy ke GitHub Pages", lalu buka `https://NAMA-KAMU.github.io/kitsu-wiki/komunitas/`.

Jika repositori sudah punya `package.json`, `astro.config.mjs`, atau `index.astro`, jangan ditimpa.

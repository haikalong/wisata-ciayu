# Jelajah Ciayu

Peta, daftar 53 tempat wisata, dan acara di Cirebon, Indramayu, Majalengka, dan Kuningan.

- `data.js`: data wisata yang dipakai website. Ubah di sini.
- `data-wisata.xlsx`: lembar kerja verifikasi. Tidak terhubung otomatis ke website.
- `acara.json`: acara yang tampil. Diperbarui otomatis setiap pagi.
- `acara-periksa.json`: acara yang meragukan (`menunggu`) dan yang ditolak pemilik (`ditolak`). Tidak tampil di website.
- `alat/periksa-acara.mjs`: pemeriksa aturan acara. Perubahan acara hanya boleh dipasang bila hasilnya "Lolos".
- `index.html`, `style.css`, `app.js`: halaman website, tanpa proses build.
- `vendor/`: Leaflet 1.9.4.

## Syarat acara tampil

1. Halaman sumbernya bisa dibuka dan dibaca, bukan hanya ringkasan hasil pencarian.
2. Tanggalnya jelas, belum lewat, dan tidak bertentangan di halaman itu atau dengan sumber lain.
3. Nama tempatnya jelas dan berada di Ciayumajakuning.
4. Terbuka untuk umum dan belum ada di daftar.

Bila syarat 1–3 meragukan, acara masuk `menunggu` beserta alasannya. Jam atau harga yang tidak disebut dikosongkan. Poster tidak disalin.

Harga tiket dan jam buka belum dikonfirmasi ke pengelola. Foto berasal dari Wikimedia Commons dan mengikuti lisensi masing-masing; kreditnya tampil di setiap foto. Data peta © kontributor OpenStreetMap.

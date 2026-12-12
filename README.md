# BruteForce Lab

Website edukasi interaktif berbahasa Indonesia untuk mempelajari algoritma brute force. Dibangun dengan JavaScript dan Vite.

Website: https://zulfikar050301.github.io/bruteforce-lab/

Repositori: https://github.com/zulfikar050301/bruteforce-lab

## Jalankan

```sh
npm install
npm run dev
```

Buka alamat lokal yang ditampilkan Vite. Untuk versi produksi gunakan `npm run build`, lalu `npm run preview`. Jalankan pengujian algoritma dengan `npm test`.

## Eksperimen

- Pilih PIN (0–9) atau kata sandi (a–z), dengan panjang target 1–6 karakter.
- Mulai atau jeda simulasi, jalankan satu percobaan, dan reset.
- Atur kecepatan dari 1 sampai 1.000 percobaan per detik.
- Amati kandidat, digit yang cocok, 12 percobaan terakhir, pseudocode, dan ukuran ruang pencarian.

Enumerasi menggunakan panjang tetap sesuai target dan urutan karakter alfabet, dimulai dari nol. PIN `042` ditemukan pada percobaan ke-43. Progres menunjukkan bagian ruang pencarian yang telah diperiksa; target dapat ditemukan sebelum 100%. Waktu berjalan hanya menghitung waktu aktif simulasi otomatis; langkah manual tidak menambahkan durasi. Kecepatan aktual adalah rata-rata percobaan otomatis terhadap waktu aktif. Rendering dapat membatasi kecepatan, khususnya pada tab tidak aktif.

Seluruh perhitungan berlangsung lokal tanpa mengirim target ke server. Google Fonts bersifat opsional; font sistem digunakan jika tidak tersedia.

## Publikasi

GitHub Actions menjalankan pengujian dan build, lalu memublikasikan folder `dist` ke GitHub Pages setiap kali ada push ke branch `main`. Publikasi juga bisa dijalankan manual dari tab Actions. Konfigurasi Vite memakai jalur aset relatif agar website dapat dijalankan dari subdirektori repositori.

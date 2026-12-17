# Kalender Jawa Digital — versi awal

Aplikasi standalone HTML/CSS/JavaScript. Tidak membutuhkan backend atau database.

## Menjalankan
1. Ekstrak folder.
2. Sajikan folder melalui HTTPS atau `localhost`, lalu buka dengan browser modern. Instalasi aplikasi dan service worker tidak tersedia saat halaman dibuka langsung sebagai `file://`.
3. Pada HTTPS atau localhost, pilih tombol pasang aplikasi jika tersedia. Browser yang mendukung prompt instalasi akan menampilkan dialog pemasangan; browser lain memberi petunjuk menu. Di iPhone/iPad, buka menu Bagikan di Safari lalu pilih Tambahkan ke Layar Utama. Tombol tidak ditampilkan jika halaman dibuka melalui `file://` atau aplikasi sudah terpasang.
4. Koneksi internet diperlukan saat pertama kali memuat pustaka JavaScript dari CDN. Shell halaman dan aset lokal akan tersedia dari cache setelah kunjungan awal.

## Struktur
- `index.html` — halaman aplikasi dan navigasi.
- `css/style.css` — desain responsif.
- `js/app.js` — logika kalender, weton, neptu, konversi tabular, dan kecocokan.
- `manifest.webmanifest`, `service-worker.js`, `js/pwa.js`, dan ikon PNG 180/192/512 — metadata aplikasi, cache shell, alur instalasi, dan ikon.

## Status akurasi (penting)
Build ini adalah prototipe fungsional, bukan kalender final yang sudah tervalidasi penuh.
- Siklus hari dan pasaran dihitung secara aritmetis dengan acuan Jumat Legi, 17 Agustus 1945; hasil 17 Desember 2026 cocok dengan almanak BMKG (Kamis Pon). Acuan ini memvalidasi fase siklus pada tanggal tersebut, bukan seluruh sistem penanggalan Jawa.
- Konversi Hijriah menggunakan kalender Islam tabular (civil arithmetic), bukan kalender resmi Indonesia/Kemenag atau hasil rukyat.
- Padanan tanggal Jawa saat ini masih pendekatan dari bulan tabular Hijriah + offset tahun 512; belum menggunakan algoritma tanggal-hari Jawa lengkap dari pustaka `@kalenderjawa/pustaka`.
- Wuku belum diaktifkan karena perlu epoch/anchor pawukon yang diverifikasi. UI menandainya "Belum tervalidasi", bukan menampilkan tebakan.
- Hari penting disediakan sebagai keterangan budaya, bukan tanggal Gregorian tetap.
- Kecocokan memakai satu varian petungan (total neptu modulo 8). Tradisi lokal dapat menggunakan rumus berbeda; hasil bukan penilaian ilmiah.

## Pustaka rujukan untuk tahap validasi
- https://github.com/kalenderjawa/pustaka — kalender Jawa abadi, dua kurup, sasi dan windu.
- https://github.com/kalenderjawa/petungan — konversi tahun Jawa/Masehi/Hijriah berbasis JDN.
- https://sihat.kemenag.go.id/ — rujukan kalender Hijriah Indonesia.

## Tahap berikutnya untuk produksi
1. Integrasikan API tanggal lengkap dari pustaka Kalender Jawa untuk konversi hari-ke-hari.
2. Tambahkan algoritma pawukon dengan epoch yang tervalidasi.
3. Uji hasil untuk tanggal acuan lintas tahun dan pergantian kurup.
4. Ganti kalender Hijriah tabular dengan data resmi Kemenag jika targetnya penanggalan resmi Indonesia.
5. Lengkapi variasi petungan kecocokan dan dokumentasikan sumber tradisinya.

# Kalender Jawa Digital

Aplikasi kalender berbasis HTML/CSS/JavaScript dengan proxy PHP untuk mengambil tanggal Hijriah dari SIHAT Kemenag.

## Menjalankan
1. Jalankan dari folder proyek dengan `php -S localhost:8000 -t .`, atau unggah folder ke hosting PHP dengan HTTPS.
2. Pastikan PHP memiliki ekstensi cURL, DOM, dan mbstring, serta server dapat mengakses `https://sihat.kemenag.go.id`.
3. Buka `http://localhost:8000` atau URL HTTPS di browser. Instalasi aplikasi dan service worker tidak tersedia saat halaman dibuka sebagai `file://`.
4. Tombol pasang aplikasi memakai prompt browser jika tersedia. Di iPhone/iPad, buka menu Bagikan di Safari lalu pilih Tambahkan ke Layar Utama.
5. Jika SIHAT tidak dapat diakses, aplikasi menampilkan konversi tabular dengan label perkiraan. Pustaka tambahan dari CDN tetap memerlukan koneksi internet saat pertama dimuat.

## Struktur
- `index.html` — halaman aplikasi dan navigasi.
- `css/style.css` — desain responsif.
- `js/app.js` — logika kalender, weton, neptu, konversi tabular, dan kecocokan.
- `api/hijriah.php` — proxy same-origin ke kalender SIHAT Kemenag.
- `manifest.webmanifest`, `service-worker.js`, `js/pwa.js`, dan ikon PNG 180/192/512 — metadata aplikasi, cache shell, alur instalasi, dan ikon.

## Status akurasi (penting)
Build ini adalah prototipe fungsional, bukan kalender final yang sudah tervalidasi penuh.
- Siklus hari dan pasaran dihitung secara aritmetis dengan acuan Jumat Legi, 17 Agustus 1945; hasil 17 Desember 2026 cocok dengan almanak BMKG (Kamis Pon). Acuan ini memvalidasi fase siklus pada tanggal tersebut, bukan seluruh sistem penanggalan Jawa.
- Tanggal Hijriah utama diminta langsung dari kalender SIHAT Kemenag melalui proxy PHP; ketika sumber tidak tersedia, hasil tabular tetap tersedia dan dilabeli sebagai perkiraan.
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
5. Perbarui parser proxy jika struktur halaman kalender SIHAT berubah dan dokumentasikan sumber data.

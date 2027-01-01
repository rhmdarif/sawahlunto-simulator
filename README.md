# Jelajah Sawahlunto

Prototipe R&D: wisata sejarah virtual kota tua Sawahlunto, satu level, berjalan di browser desktop dan HP.

- Main tanpa server: jalankan `npm install` dan `npm run build`, lalu buka `dist/index.html` (semuanya ada di satu berkas).
- Mengembangkan: `npm install`, lalu `npm run dev`.
- Uji isi: `npm test`.
- Bermain bersama lewat server sendiri: `npm run build`, lalu `npm run server`, dan buka `http://localhost:8080`. HP di Wi-Fi yang sama membuka `http://<alamat IP komputer>:8080`.

## Memasang server

Satu proses Node menyajikan game dan meneruskan posisi pemain lewat WebSocket (`/ws`), tanpa basis data. Semua pemain harus masuk ke proses yang sama, jadi jalankan satu salinan saja.

- **VPS:** pasang Docker, arahkan DNS domain ke VPS, lalu `DOMAIN=game.contoh.id docker compose up -d --build`. HTTPS diurus Caddy.
- **Layanan hosting yang menerima Dockerfile dan WebSocket:** pakai `Dockerfile`; porta dibaca dari `PORT`, pemeriksaan kesehatan di `/sehat`.
- Pilih lokasi di Jakarta atau Singapura. Hosting PHP biasa tidak bisa menjalankan server ini.
- Pengaturan lain (`MAKS`, `ASAL`, `PROKSI`) dijelaskan di awal `server/index.mjs`.

## Isi proyek

| Berkas | Isi |
| --- | --- |
| `src/content.js` | 30 titik informasi, letaknya, catatan perbedaan, dan sumbernya. Ubah teks di sini. |
| `src/tempat.js` | Letak, arah hadap, dan ukuran bangunan utama. Geser bangunan di sini. |
| `src/world.js` | Model bangunan utama, museum, dan papan. |
| `src/kawasan.js` | Masjid Agung, stasiun, Gedung Pusat Kebudayaan, dan Lapangan Segitiga beserta benda di sekitarnya, dicocokkan dengan Street View. |
| `src/ruas.js` | Ruas Masjid Agung sampai stasiun: dua jembatan di atas Batang Lunto, tembok penahan, pasar, gapura, dan benda di tepi jalan. |
| `src/kotatua.js` | Rupa jalan di seluruh kota: kanstin, garis, tiang listrik, pagar, tembok penahan, ruko gonjong, lapangan, pelataran pasar, halaman silo. |
| `src/wisata.js` | Objek wisata tambahan: Rumah Pek Sin Kek, Roemah Komidi, Hotel Ombilin, gerbang Santa Lucia dan Museum Tambang, Tugu M. Yamin, Taman Koncek, penanda tiga museum budaya. |
| `src/kereta.js`, `src/film.js` | Gerbong Mak Itam yang bisa dinaiki, kendali filmnya, dan gambar serta narasi tiap bab film. |
| `src/rambu.js` | Rambu dilarang masuk di Jl. A. Yani dan Jl. Yos Sudarso, rambu belok kiri, serta peringatan bagi pemain yang melawan arah. |
| `src/lintasan.js` | Pita jalan menerus dengan tikungan mulus. |
| `src/kota.js` | Jalan, sungai, jembatan, rel, rumah, bukit, pohon dari data peta. |
| `src/peta-data.js` | Data peta. Dasarnya dari `python peta/olah.py` dan `peta/osm.json`, lalu disunting lagi di luar skrip itu. **Jangan jalankan ulang `olah.py` tanpa cadangan**, lihat di bawah. |
| `src/builder.js` | Pembuat geometri dan penghalang jalan. |
| `src/materials.js` | Warna, tekstur, dan papan tulisan (semua dibuat lewat kode). |
| `src/main.js` | Kontrol, berkendara (tombol B), kamera (orang pertama dan ketiga, tombol V; otomatis atau bebas, tombol C), panel, dan peta. |
| `src/kendaraan.js` | Model dan sifat jalan sepeda dan sepeda motor (kecepatan, rem, belok). |
| `src/jalur.js` | Jaringan lajur kendaraan dari data jalan OpenStreetMap, serta aturan satu arah Jl. Yos Sudarso (ke selatan), Jl. A. Yani (ke utara), dan penghubungnya di dekat pasar. |
| `src/keramaian.js`, `src/orang.js` | Lalu lintas, pejalan kaki, warga yang berkumpul, sepak bola, dan cara menggambarnya. |
| `src/bersama.js`, `src/kabar.js` | Bermain bersama: posisi, nama, lambaian, dan berboncengan motor (tombol G) lewat kemampuan `room` dan `user` artifact Claude. `db` menjadi jalur cadangan (`hadir/`) dan tempat catatan sambungan (`diagnosa/`, tanpa nama). Di luar artifact bagian ini diam. |
| `server/index.mjs`, `src/soket.js` | Server multipemain sendiri dan sambungan game ke sana. Dipakai otomatis kalau halaman disajikan oleh server itu. |
| `src/tokoh.js` | Karakter pemain dan penjaga agar kamera orang ketiga tidak menembus tembok atau atap. |
| `src/audio.js` | Suara sungai, burung, langkah, sirene, peluit, dan uap kereta. |

Data peta © kontributor OpenStreetMap, lisensi ODbL. Atribusinya tampil di layar peta dan harus dipertahankan.

## Data peta yang belum bisa dibuat ulang

Versi 31 Desember 2026 memuat tiga perubahan pada `src/peta-data.js` yang belum ada di `peta/olah.py`:

- titik jalan dihaluskan, dan tiap jalan mencatat jalan penyambung di kedua ujungnya (unsur kelima);
- kontur di sekitar jalan diubah;
- sebagian tapak bangunan digeser atau dikecilkan, dan papan nama Rumah Pek Sin Kek, Pegadaian, serta Museum Tambang dipindah ke `src/wisata.js`.

Menjalankan `olah.py` menimpa semuanya, dan kode sekarang membutuhkan unsur kelima itu.

## Yang disederhanakan

- Jalan, sungai, rel, dan tapak bangunan berskala 1:1 dari OpenStreetMap. Kelengkapannya mengikuti data itu.
- Kontur dari data ketinggian AWS Terrain Tiles (ketelitian mendatar sekitar 10–30 m), dihaluskan. Tanjakan kecil dan tangga kampung tidak terekam.
- Rel dan hulu Batang Lunto dipatok manual (`PROFIL_REL` di `peta/olah.py`), berangkat dari papan stasiun +262 m. Halaman bangunan utama diratakan.
- Jalan dan rel stasiun–silo datar setinggi stasiun, dengan jembatan di atas Jl. Soekarno Hatta dan Batang Lunto (`ATAS`, `BAWAH`, `DEK` di `peta/olah.py`). Bentuknya dicocokkan dengan citra Google Maps dan Street View Februari 2025; tinggi bebas sekitar 5 m adalah taksiran dari foto.
- Ruas Masjid Agung–stasiun hampir datar di atas tanggul, dengan pasar sekitar tiga meter lebih rendah di timurnya (`koridor` di `peta/olah.py`), menurut Street View Februari 2025. Tinggi tanggul, jembatan, dan bangunan adalah taksiran dari foto. Beberapa tapak rumah di utara masjid digeser ke tepi jalan karena data peta menjorok ke aspal.
- Tinggi, atap, warna, dan jendela rumah biasa adalah perkiraan. Arah muka bangunan utama ditafsirkan dari bentuk tapak dan jalan terdekat.
- Bentuk bangunan mengikuti foto di Wikimedia Commons, tanpa memakai fotonya.
- Kawasan masjid, stasiun, dan Lapangan Segitiga mengikuti Google Street View Februari 2025. Gedung Pusat Kebudayaan mengikuti foto Agustus 2019, saat atapnya masih ada; Februari 2025 gedungnya tanpa atap dan dipagari. Ukuran tinggi, jumlah pohon, gerobak, dan gerbong adalah taksiran. Spanduk, iklan, dan orang tidak ditiru.
- Jalan, tekstur, dan bangunan di luar kawasan itu dicocokkan dengan Street View (umumnya Februari 2025; gang Tanah Lapang 2019, halaman silo 2015) di sekitar 40 titik, bukan rumah per rumah. Rumah di antara titik itu mengikuti pola umum. Badan jalan diratakan melintang (`rataJalan` di `peta/olah.py`). Mural di jalan timur adalah pola karangan sendiri.
- Belum dibuat: selasar dan gerbang RSUD, sekolah di seberang Koperasi, kantor lurah bergonjong, taman bermain dekat silo.
- Sepeda dan motor muncul di tempat saat dipilih dan hilang saat turun. Lalu lintas dan warga hanya hiasan: jenis kendaraan, jumlah, dan letak orang bukan data nyata. Kecepatan puncak 32 dan 54 km/jam.
- Nisan di museum hanya ilustrasi. Letak Mak Itam dan gerbong di rel juga pilihan kami.
- Mode bersama hanya membagikan pemain. Lalu lintas, warga, dan bola dijalankan sendiri di tiap perangkat, jadi berbeda di tiap layar. Pemain tidak saling menghalangi.
- Lorong Mbah Soero belum bisa dimasuki.
- Teks sejarah berasal dari sumber daring dan belum diperiksa ahli atau pengelola museum. Bagian yang sumbernya tidak sepakat diberi catatan di panelnya.

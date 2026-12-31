# Jelajah Sawahlunto

Prototipe R&D: wisata sejarah virtual kota tua Sawahlunto, satu level, berjalan di browser desktop dan HP.

- Main tanpa server: jalankan `npm install` dan `npm run build`, lalu buka `dist/index.html` (semuanya ada di satu berkas).
- Mengembangkan: `npm install`, lalu `npm run dev`.
- Uji isi: `npm test`.

## Isi proyek

| Berkas | Isi |
| --- | --- |
| `src/content.js` | 16 titik informasi, letaknya, catatan perbedaan, dan sumbernya. Ubah teks di sini. |
| `src/tempat.js` | Letak, arah hadap, dan ukuran bangunan utama. Geser bangunan di sini. |
| `src/world.js` | Model bangunan utama, museum, dan papan. |
| `src/kawasan.js` | Masjid Agung, stasiun, Gedung Pusat Kebudayaan, dan Lapangan Segitiga beserta benda di sekitarnya, dicocokkan dengan Street View. |
| `src/ruas.js` | Ruas Masjid Agung sampai stasiun: dua jembatan di atas Batang Lunto, tembok penahan, pasar, gapura, dan benda di tepi jalan. |
| `src/kotatua.js` | Rupa jalan di seluruh kota: kanstin, garis, tiang listrik, pagar, tembok penahan, ruko gonjong, lapangan, pelataran pasar, halaman silo. |
| `src/kota.js` | Jalan, sungai, jembatan, rel, rumah, bukit, pohon dari data peta. |
| `src/peta-data.js` | Dibuat oleh `python peta/olah.py` dari `peta/osm.json`. Jangan diubah langsung. |
| `src/builder.js` | Pembuat geometri dan penghalang jalan. |
| `src/materials.js` | Warna, tekstur, dan papan tulisan (semua dibuat lewat kode). |
| `src/main.js` | Kontrol, berkendara (tombol B), kamera (orang pertama dan ketiga, tombol V; otomatis atau bebas, tombol C), panel, dan peta. |
| `src/kendaraan.js` | Model dan sifat jalan sepeda dan sepeda motor (kecepatan, rem, belok). |
| `src/jalur.js` | Jaringan lajur kendaraan dari data jalan OpenStreetMap. |
| `src/keramaian.js`, `src/orang.js` | Lalu lintas, pejalan kaki, warga yang berkumpul, sepak bola, dan cara menggambarnya. |
| `src/tokoh.js` | Karakter pemain dan penjaga agar kamera orang ketiga tidak menembus tembok atau atap. |
| `src/audio.js` | Suara sungai, burung, langkah, dan sirene. |

Data peta © kontributor OpenStreetMap, lisensi ODbL. Atribusinya tampil di layar peta dan harus dipertahankan.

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
- Lorong Mbah Soero belum bisa dimasuki.
- Teks sejarah berasal dari sumber daring dan belum diperiksa ahli atau pengelola museum. Bagian yang sumbernya tidak sepakat diberi catatan di panelnya.

// Semua teks sejarah ada di berkas ini. Setiap titik wajib punya sumber.
// `beda` dipakai bila sumber-sumbernya tidak sepakat.
import { dari } from './tempat.js';

const S = {
  unesco: ['UNESCO World Heritage Centre, no. 1610', 'https://whc.unesco.org/en/list/1610/'],
  amril: ['Fazhuni Amril, Pola Penempatan Bangunan Perkantoran Sawahlunto (2023)', 'https://ejurnal.ung.ac.id/index.php/jhcj/article/download/26306/9042'],
  syafrini: ['Syafrini dkk., International Journal of Intangible Heritage (2020)', 'https://ijih.org/volumes/article/950'],
  mcgregor: ['K. McGregor, Inside Indonesia (2024)', 'https://www.insideindonesia.org/editions/edition-155-jan-mar-2024/colonial-industrial-heritage-and-memory'],
  ransoemWiki: ['Wikipedia: Museum Goedang Ransoem', 'https://id.wikipedia.org/wiki/Museum_Goedang_Ransoem'],
  ketel: ['Blog museum Sawahlunto: Periuk Besar / Ketel (2013)', 'https://sawahluntomuseum.wordpress.com/2013/05/10/periuk-besar-ketel-koleksi-museum-goedang-ransoem/'],
  tungkuFoto: ['Foto tungku, Wikimedia Commons (2024)', 'https://commons.wikimedia.org/wiki/File:Museum_Goedang_Ransoem_ADSC02725.jpg'],
  travelRansoem: ['Indonesia.travel: Museum Goedang Ransoem', 'https://www.indonesia.travel/gb/en/destination/sumatra/west-sumatra/museum-goedang-ransoem'],
  rriSoero: ['RRI: Lubang Tambang Mbah Soero (2026)', 'https://rri.co.id/en/tourism/2773587/southeast-asias-first-coal-mining-center-stands-in-sawahlunto-museum'],
  rriKereta: ['RRI: Museum Kereta Api Sawahlunto (2026)', 'https://rri.co.id/en/tourism/2776315/museum-highlights-sawahlunto-coal-railway-heritage'],
  gnfi: ['Good News From Indonesia: Museum Kereta Api (2024)', 'https://www.goodnewsfromindonesia.id/2024/12/06/museum-kereta-api-sawahlunto-yang-dulu-stasiun-kedua-di-indonesia'],
  e10: ['Wikipedia: Indonesian Railways Class E10', 'https://en.wikipedia.org/wiki/Indonesian_Railways_Class_E10'],
  cnnMakItam: ['CNN Indonesia: Mak Itam (2019)', 'https://www.cnnindonesia.com/gaya-hidup/20191031155525-269-444546/mak-itam-legenda-uap-hitam-dari-tanah-minangkabau'],
  detik: ['detikFinance: Mak Itam hidup lagi (2022)', 'https://finance.detik.com/infrastruktur/d-6472558/kereta-mak-itam-sawahlunto-hidup-lagi'],
  kota: ['Wikipedia: Sawahlunto', 'https://en.wikipedia.org/wiki/Sawahlunto'],
  tambang: ['Wikipedia: Ombilin Coal Mine', 'https://en.wikipedia.org/wiki/Ombilin_Coal_Mine'],
  masjid: ['Wikipedia: Nurul Islam Great Mosque', 'https://en.wikipedia.org/wiki/Nurul_Islam_Great_Mosque'],
  gluckTravel: ['Indonesia.travel: Sawahlunto', 'https://www.indonesia.travel/en/destination/area/sawahlunto'],
  gluckFoto: ['Foto KITLV 179170, sekitar 1935', 'https://commons.wikimedia.org/wiki/File:Soci%C3%ABteit_Gluck_Auf_te_Sawahloento,_KITLV_179170.tiff'],
  siloCnn: ['CNN Indonesia: Pasar Silo (2018)', 'https://www.cnnindonesia.com/gaya-hidup/20181022162420-269-340448/genpi-sawahlunto-luncurkan-pasar-silo'],
};

// x/z: letak papan (meter, sama dengan tempat.js). rot: arah hadap papan. 0 = selatan.
// Papan di dalam museum memakai koordinat lokal bangunannya lewat dari().
export const POINTS = [
  {
    id: 'stasiun', x: -69, z: 121.5, rot: 2.09, judul: 'Stasiun Sawahlunto', masa: 'Kini Museum Kereta Api',
    isi: ['Dari stasiun ini batu bara diberangkatkan ke pelabuhan Emmahaven, yang kini bernama Teluk Bayur. Jalur kereta gunung sepanjang 155 kilometer menghubungkan tambang dengan pantai barat Sumatra.',
      'Angkutan batu bara berhenti pada 2003. Bangunannya dibuka sebagai museum pada 17 Desember 2005.'],
    beda: 'Tahun berdirinya stasiun berbeda-beda: 1894 menurut papan di museum, 1902 menurut RRI, dan dipakai sejak 1912 menurut Syafrini dkk.',
    sumber: [S.unesco, S.rriKereta, S.syafrini, S.gnfi],
  },
  {
    id: 'makitam', x: -67.4, z: 139.8, rot: 1.37, judul: 'Mak Itam, lokomotif E1060', masa: 'Lokomotif uap bergigi',
    isi: ['“Mak Itam” berarti paman hitam dalam bahasa Minangkabau. Julukan ini datang dari badan lokomotif yang hitam dan asapnya yang pekat. Kelas E10 dibuat untuk rel bergigi di jalur pegunungan Sawahlunto–Padang.',
      'E1060 dibawa ke museum Ambarawa pada 1988 dan kembali ke Sawahlunto pada Desember 2007. Setelah sempat berhenti, kereta ini dijalankan lagi pada Desember 2022 untuk rute Sawahlunto–Muaro Kalaban.'],
    sumber: [S.e10, S.cnnMakItam, S.detik],
  },
  {
    id: 'silo', x: -207, z: -203, rot: 1.85, judul: 'Tiga silo batu bara', masa: 'Penyimpanan batu bara',
    isi: ['Batu bara yang sudah dibersihkan disimpan di sini sebelum diangkut ke pelabuhan. Ketiga silonya sudah lama tidak dipakai, tetapi masih menjadi penanda kota.',
      'Sirene di silo masih berbunyi pukul 07.00, 13.00, dan 16.00. Pada masa Hindia Belanda, bunyinya menandai jam kerja orang rantai.'],
    beda: 'Jadwal sirene berasal dari Wikipedia dan belum kami cocokkan dengan sumber setempat.',
    sumber: [S.kota, S.siloCnn],
  },
  {
    id: 'masjid', x: 33, z: 486, rot: 1.26, judul: 'Masjid Agung Nurul Islam', masa: 'Semula pembangkit listrik, 1894',
    isi: ['Bangunan ini awalnya pembangkit listrik tenaga uap pertama di Sawahlunto, yang memanfaatkan air Batang Lunto. Karena debit sungai menyusut, pembangkit pengganti dibangun di Salak, Talawi, pada 1924.',
      'Pada masa revolusi, bekas pembangkit ini menjadi tempat berlindung dan merakit senjata. Sejak 1952 bangunannya menjadi masjid, dan cerobong asapnya menjadi menara.'],
    beda: 'Tinggi menara ditulis 80 atau 85 meter. Di prototipe ini dibuat 80 meter. Warna putih mengikuti Google Street View Februari 2025; pada foto September 2019 kubahnya masih merah.',
    sumber: [S.amril, S.masjid, S.kota],
  },
  {
    id: 'kota', x: -54, z: -172, rot: -0.41, judul: 'Kota yang lahir dari batu bara', masa: 'Warisan Dunia UNESCO, 2019',
    isi: ['Insinyur Belanda Willem Hendrik de Greve menemukan batu bara Ombilin pada 1868. Tambang terbuka mulai bekerja pada 1892, lalu tumbuh kota tambang yang terencana dengan lebih dari 7.000 penduduk.',
      'Pekerjanya adalah orang Minangkabau setempat, buruh kontrak dari Jawa dan Tiongkok, serta narapidana yang disebut orang rantai. UNESCO mencatat tambang, kota, jalur kereta, dan pelabuhannya sebagai satu sistem yang utuh.'],
    beda: 'Tahun penemuan batu bara ditulis 1868 di sebagian besar sumber, dan sekitar 1867 di satu artikel CNN Indonesia.',
    sumber: [S.unesco, S.tambang],
  },
  {
    id: 'kantor', x: -33, z: -213, rot: -0.6, judul: 'Kantor pusat tambang Ombilin', masa: 'Dibangun 1916',
    isi: ['Gedung bermenara ini dulu bernama Hoofdkantoor van de Steenkolenmijn Ombilin. Dari sini administrasi tambang dijalankan. Letaknya dekat lubang tambang dan jalan utama agar pekerjaan mudah diatur.',
      'Denah aslinya sekitar 65 × 50 meter, berlantai dua, dari bata dan batu, dengan atap limas. Kini dipakai PT Bukit Asam.'],
    sumber: [S.amril, S.kota],
  },
  {
    id: 'gluckauf', x: -68, z: -97.5, rot: 2.85, judul: 'Societeit Glück Auf', masa: 'Dibangun 1910',
    isi: ['Gedung ini adalah balai pergaulan pada masa Belanda, tempat bermain bowling dan biliar. Warga menyebutnya Rumah Bola. “Glück auf” adalah salam para penambang di Jerman.',
      'Kini namanya Gedung Pusat Kebudayaan Sawahlunto. Foto sekitar 1935 memperlihatkan gedung ini dari seberang jembatan.'],
    beda: 'Tahun 1910 berasal dari situs pariwisata nasional. Kami belum menemukan arsip yang memastikannya. Bentuk di sini mengikuti foto Google Street View Agustus 2019. Pada foto Februari 2025 atapnya sudah tidak ada dan gedungnya dipagari.',
    sumber: [S.gluckTravel, S.gluckFoto],
  },
  {
    id: 'gereja', x: -3, z: -28, rot: -2.93, judul: 'Gereja Santa Barbara', masa: 'Sekitar 1920',
    isi: ['Gereja Katolik ini memakai nama Santa Barbara, yang dalam tradisi Katolik dikenal sebagai pelindung para penambang. Letaknya tepat di samping gedung koperasi tambang.',
      'Jendela runcing dan menara lonceng kecil di atas atap masih menjadi cirinya.'],
    beda: 'Satu ensiklopedia daring menyebut pembangunannya 1919–1920. Kami belum menemukan arsip gereja yang memastikannya.',
    sumber: [['Ensiklopedia STEKOM: Gereja Santa Barbara', 'https://p2k.stekom.ac.id/ensiklopedia/Gereja_Santa_Barbara,_Sawahlunto'], S.kota, S.amril],
  },
  {
    id: 'koperasi', x: -33.5, z: -25.5, rot: -2.41, judul: 'Koperasi Ons Belang', masa: 'Dibangun 1920',
    isi: ['Ons Belang, “kepentingan kita” dalam bahasa Belanda, adalah koperasi untuk warga Eropa dan Indo-Eropa. Tugasnya menjaga kestabilan harga kebutuhan pokok.',
      'Bangunan dua lantai ini berukuran 20 × 15 meter dan punya 14 ruangan. Gedungnya pernah menjadi asrama, lalu dipakai koperasi tambang, minimarket, dan apotek.'],
    sumber: [S.amril],
  },
  {
    id: 'soero', x: 197.5, z: -247, rot: -0.11, judul: 'Lubang Tambang Mbah Soero', masa: 'Digali 1898',
    isi: ['Lubang ini semula bernama Lubang Soegar dan digali oleh orang rantai. Namanya kini mengikuti Mbah Soero, mandor yang dikenang dalam cerita warga sebagai orang yang ulet dan disegani.',
      'Air yang merembes membuat lubang ditutup. Pada 2007 airnya dipompa keluar, lalu sepanjang 185 meter lorong dibuka untuk pengunjung pada April 2008. Di prototipe ini lorongnya belum bisa dimasuki.'],
    beda: 'Tahun penutupan ditulis 1930 atau 1932, bergantung sumbernya.',
    sumber: [S.syafrini, S.rriSoero, S.kota],
  },
  {
    id: 'ransoem', x: 366, z: -298, rot: -0.1, judul: 'Goedang Ransoem', masa: 'Dapur umum, 1918',
    isi: ['Kompleks ini memasak untuk pekerja tambang, narapidana, keluarga mereka, dan pasien rumah sakit. Museum mencatat lebih dari 65 pikul nasi, sekitar 3.900 kilogram, dimasak setiap hari oleh kira-kira 100 pegawai.',
      'Setelah kemerdekaan, bangunannya pernah menjadi sekolah dan tempat tinggal. Museum dibuka pada 17 Desember 2005. Masuklah ke bangunan utama lewat pintu dari halaman ini.'],
    beda: 'Jumlah orang yang diberi makan ditulis 6.000 atau 7.000. Akhir masa dapur ditulis 1930 atau 1942.',
    sumber: [S.syafrini, S.mcgregor, S.travelRansoem, S.ransoemWiki],
  },
  {
    id: 'tungku', x: 379, z: -300, rot: -0.74, judul: 'Tungku uap buatan Jerman', masa: 'Bertahun 1894',
    isi: ['Dapur ini tidak memasak dengan api di bawah periuk. Batu bara dibakar di tungku untuk menghasilkan uap panas. Uap itu dialirkan lewat pipa di ruang bawah tanah ke tungku masak.',
      'Pada rangka besinya tertulis angka 1894 dan “Röhrendampfkesselfabrik, D.R. Patente No. 13449 & 42321”. Tungkunya lebih tua daripada dapur yang dilayaninya.'],
    beda: 'Panel museum yang dikutip McGregor menyebut perusahaan Jerman Senking sebagai pemasok peralatan uap.',
    sumber: [S.tungkuFoto, S.ransoemWiki, S.mcgregor],
  },
  {
    id: 'periuk', ...dari('ransoem', -6, 3.1), dalam: true, judul: 'Periuk raksasa', masa: 'Peralatan dapur umum',
    isi: ['Diameternya 124 sampai 132 sentimeter, dengan badan setinggi 60 sampai 62 sentimeter. Lapisan dalam dan langsangnya, yaitu saringan untuk mengukus, terbuat dari nikel.',
      'Satu periuk hanya bisa diangkat enam sampai delapan orang dewasa. Karena itu setiap periuk punya tiang katrol sekitar dua meter untuk menaikkan langsang dan tutupnya. Tujuh periuk ditemukan kembali lewat keterangan warga.'],
    sumber: [S.ketel, S.ransoemWiki, S.mcgregor],
  },
  {
    id: 'jatah', ...dari('ransoem', 6.5, 3.3, -Math.PI / 2), dalam: true, judul: 'Jatah makan sehari', masa: 'Per pekerja',
    isi: ['Panel museum mencatat jatah harian seorang pekerja: 1.375 gram beras, 125 gram ikan asin, 250 gram sayur, dan 125 gram lepeh-lepeh, makanan tradisional.',
      'Anak-anak pekerja ikut bekerja di dapur demi sepiring makanan. Menurut McGregor, ini menunjukkan bahwa jatah untuk keluarga sangat sedikit.'],
    sumber: [S.mcgregor],
  },
  {
    id: 'orangrantai', ...dari('ransoem', 12.5, -0.5, -Math.PI / 2), dalam: true, judul: 'Orang rantai', masa: 'Narapidana pekerja tambang',
    isi: ['Mereka adalah narapidana dari berbagai penjara di Hindia Belanda yang dipaksa menambang dengan rantai di tubuh. Sebagian besar disebut tahanan politik yang melawan Belanda, bukan penjahat biasa.',
      'Nama mereka tidak dicatat. Nisan yang tersisa hanya memuat nomor, sama dengan nomor yang ditato di badan. Setelah merdeka, banyak yang menetap dan menjadi leluhur warga Sawahlunto.'],
    beda: 'Jumlah seluruhnya tidak pasti. Nisan di ruangan ini hanya ilustrasi, jadi nomornya sengaja dikosongkan.',
    sumber: [S.syafrini, S.mcgregor, S.unesco],
  },
  {
    id: 'linimasa', ...dari('ransoem', 3, -3.8), dalam: true, judul: 'Sawahlunto dari masa ke masa', masa: '1868–2019',
    isi: ['1868: de Greve menemukan batu bara. 1892: tambang terbuka mulai bekerja. 1894: rel kereta mencapai Sawahlunto. 1898: Lubang Soegar digali.',
      '1916: kantor pusat tambang berdiri. 1918: dapur umum dibangun. 2005: Goedang Ransoem dibuka sebagai museum. 2019: UNESCO menetapkan Warisan Tambang Batubara Ombilin sebagai Warisan Dunia.'],
    sumber: [S.tambang, S.kota, S.amril, S.syafrini, S.unesco],
  },
];

export const LINIMASA = [['1868', 'Batu bara\nditemukan'], ['1892', 'Tambang\ndibuka'], ['1894', 'Rel sampai\ndi kota'], ['1898', 'Lubang\nSoegar'], ['1916', 'Kantor\npusat'], ['1918', 'Dapur\numum'], ['2005', 'Museum\ndibuka'], ['2019', 'Warisan\nDunia']];

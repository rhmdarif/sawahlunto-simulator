// Film animasi sejarah kereta, digambar langsung ke kanvas 1280 x 720.
// j = judul bab, d = lama dalam detik, s = narasi.
export const FILM_BAB = [
  { j: 'Mak Itam', d: 9, s: 'Selamat datang di gerbong Mak Itam. Inilah kisah kereta batu bara Sawahlunto.' },
  {
    j: '1868 · Batu bara di balik gunung',
    d: 12,
    s: 'Pada 1868, insinyur Belanda Willem Hendrik de Greve menemukan batu bara Ombilin. Tetapi tambangnya terkurung pegunungan, jauh dari laut.',
  },
  {
    j: '1887–1894 · Rel menuju laut',
    d: 16,
    s: 'Pembangunan rel dimulai pada 1887. Jalur ke Padang Panjang dibuka pada 1891, lalu Solok sampai Muaro Kalaban pada 1892. Pada 1 Januari 1894, rel akhirnya tiba di Sawahlunto.',
  },
  {
    j: 'Rel bergigi',
    d: 13,
    s: 'Tanjakan di Bukit Barisan terlalu curam untuk kereta biasa. Maka di tengah rel dipasang gigi baja, yang dicengkeram oleh roda gigi lokomotif.',
  },
  { j: 'Lubang Kalam', d: 11, s: 'Sebelum sampai di Sawahlunto, kereta menembus bukit lewat Lubang Kalam, terowongan sepanjang lebih dari delapan ratus meter.' },
  { j: 'Dari tambang ke pelabuhan', d: 13, s: 'Dari kota ini, batu bara menempuh sekitar 155 kilometer menuju Emmahaven, pelabuhan yang sekarang bernama Teluk Bayur.' },
  {
    j: 'E1060, si paman hitam',
    d: 14,
    s: 'Lokomotif E1060 buatan Jerman tahun 1965. Badannya hitam dan asapnya pekat, sehingga orang Minang menjulukinya Mak Itam, artinya paman hitam.',
  },
  {
    j: 'Pergi dan pulang',
    d: 16,
    s: 'Setelah lokomotif diesel datang, Mak Itam pensiun dan dibawa ke Ambarawa pada 1988. Ia pulang ke Sawahlunto pada Desember 2007, lalu menjadi kereta wisata pada 2009.',
  },
  {
    j: 'Hidup lagi',
    d: 13,
    s: 'Mak Itam sempat rusak dan berhenti bertahun-tahun. Pada Desember 2022 ia berjalan lagi, menempuh empat kilometer dari Sawahlunto ke Muaro Kalaban.',
  },
  { j: 'Terima kasih sudah naik', d: 8, s: 'Terima kasih sudah naik. Silakan turun, dan lanjutkan perjalanan Anda di Sawahlunto.' },
];

// bab = nomor bab, t = detik sejak bab mulai, T = detik sejak film dibuka, kurangi = kurangi gerakan.
export function gambarFilm(c, bab, t, T, kurangi) {
  let W = 1280,
    H = 720,
    TAU = Math.PI * 2,
    cl = (e, a = 0, b = 1) => Math.max(a, Math.min(b, e)),
    hal = (e) => ((e = cl(e)), e * e * (3 - 2 * e)),
    kotak = (x, y, w, h, f) => {
      c.fillStyle = f;
      c.fillRect(x, y, w, h);
    },
    bulat = (x, y, r, f) => {
      c.fillStyle = f;
      c.beginPath();
      c.arc(x, y, Math.max(0, r), 0, TAU);
      c.fill();
    },
    teks = (e, x, y, u, f = '#f6f2e8', a = 'center', b = 700) => {
      c.font = `${b} ${u}px "Zilla Slab", serif`;
      c.fillStyle = f;
      c.textAlign = a;
      c.textBaseline = 'alphabetic';
      c.fillText(e, x, y);
    },
    langit = (a, b) => {
      let g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, a);
      g.addColorStop(1, b);
      kotak(0, 0, W, H, g);
    },
    bukit = (y, a, f, g, s = 1) => {
      c.fillStyle = f;
      c.beginPath();
      c.moveTo(0, H);
      for (let x = 0; x <= W; x += 20)
        c.lineTo(x, y - a * (0.55 * Math.sin((x + g) * 0.0043 * s) + 0.3 * Math.sin((x + g) * 0.0101 * s + 1) + 0.15 * Math.sin((x + g) * 0.023 * s + 2)));
      c.lineTo(W, H);
      c.fill();
    },
    asap = (x, y, s, k = 1, f = '240,236,226') => {
      for (let i = 0; i < 9; i++) {
        let q = (((T * 0.55 * k + i / 9) % 1) + 1) % 1;
        bulat(x - q * 250 * s * k, y - q * 120 * s - Math.sin(q * 6 + i) * 8 * s, (12 + q * 46) * s, `rgba(${f},${0.55 * (1 - q)})`);
      }
    },
    roda = (x, y, r, a, f = '#1d1b1a', p = '#a5352b') => {
      bulat(x, y, r, f);
      bulat(x, y, r * 0.78, p);
      bulat(x, y, r * 0.66, f);
      c.strokeStyle = p;
      c.lineWidth = r * 0.12;
      for (let i = 0; i < 6; i++) {
        let q = a + (i * TAU) / 6;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + Math.cos(q) * r * 0.7, y + Math.sin(q) * r * 0.7);
        c.stroke();
      }
      bulat(x, y, r * 0.18, p);
    },
    lok = (x, y, s, a, uap = 1, no = 1) => {
      // tampak samping, menghadap kanan; (x,y) = tengah bawah di atas rel
      if (uap) asap(x + 158 * s, y - 232 * s, s, uap);
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      kotak(-235, -78, 470, 18, '#1a1918');
      kotak(-245, -86, 14, 40, '#a5352b');
      kotak(231, -86, 14, 40, '#a5352b');
      bulat(252, -68, 9, '#1a1918');
      bulat(-252, -68, 9, '#1a1918');
      kotak(-60, -190, 270, 84, '#232120');
      bulat(210, -148, 42, '#232120');
      bulat(214, -148, 30, '#343130');
      kotak(-60, -194, 262, 7, '#3b3735');
      for (let e of [0, 70, 140]) kotak(e, -190, 5, 84, '#3b3735');
      kotak(-70, -150, 190, 72, '#2b2827');
      kotak(-70, -150, 190, 5, '#4a4441');
      kotak(146, -232, 26, 46, '#1a1918');
      kotak(140, -238, 38, 10, '#3b3735');
      kotak(60, -216, 36, 30, '#232120');
      bulat(78, -216, 18, '#232120');
      bulat(20, -198, 10, '#b58a3c');
      kotak(-228, -226, 160, 150, '#232120');
      kotak(-242, -238, 190, 14, '#1a1918');
      kotak(-205, -206, 52, 50, '#d8b872');
      kotak(-140, -206, 52, 50, '#d8b872');
      kotak(-190, -128, 96, 28, '#1a1918');
      c.font = '700 22px "Zilla Slab", serif';
      c.fillStyle = '#e2c06a';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      no && c.fillText('E 10 60', -142, -113);
      bulat(236, -176, 11, '#ffe9b0');
      for (let i = 0; i < 5; i++) roda(-150 + i * 70, -34, 33, a);
      kotak(170, -74, 54, 34, '#2b2827');
      let q = Math.cos(a) * 14,
        w = Math.sin(a) * 14;
      c.strokeStyle = '#c9c5bc';
      c.lineWidth = 8;
      c.beginPath();
      c.moveTo(-150 + q, -34 + w);
      c.lineTo(130 + q, -34 + w);
      c.stroke();
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(60 + q, -34 + w);
      c.lineTo(186 + q * 0.8, -56);
      c.stroke();
      c.restore();
    },
    bak = (x, y, s, a, isi = 1) => {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      kotak(-110, -44, 220, 12, '#1a1918');
      c.fillStyle = '#5b3a2a';
      c.beginPath();
      c.moveTo(-108, -126);
      c.lineTo(108, -126);
      c.lineTo(98, -44);
      c.lineTo(-98, -44);
      c.fill();
      for (let e of [-60, 0, 60]) kotak(e - 3, -124, 6, 80, '#3f281d');
      if (isi) {
        c.fillStyle = '#161514';
        c.beginPath();
        c.moveTo(-104, -126);
        for (let i = 0; i <= 10; i++) c.lineTo(-104 + i * 20.8, -138 - Math.abs(Math.sin(i * 2.3)) * 18 * Math.sin((i / 10) * Math.PI));
        c.lineTo(104, -126);
        c.fill();
      }
      for (let e of [-70, 70]) roda(e, -22, 21, a, '#1d1b1a', '#6b6660');
      kotak(108, -42, 14, 8, '#1a1918');
      c.restore();
    },
    gerbong = (x, y, s, a) => {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      kotak(-190, -46, 380, 12, '#1a1918');
      kotak(-186, -190, 372, 146, '#3f8f7c');
      kotak(-186, -178, 372, 66, '#d9a514');
      for (let i = 0; i < 7; i++) kotak(-172 + i * 50, -172, 36, 50, '#2f3a40');
      c.fillStyle = '#7a4a37';
      c.beginPath();
      c.moveTo(-200, -188);
      c.quadraticCurveTo(0, -232, 200, -188);
      c.fill();
      for (let e of [-140, -95, 95, 140]) roda(e, -22, 21, a, '#1d1b1a', '#6b6660');
      c.restore();
    },
    rel = (y, g, f = '#54483c') => {
      kotak(0, y + 8, W, 30, '#8d8172');
      for (let x = -((g % 44) + 44) % 44; x < W; x += 44) kotak(x, y + 6, 26, 12, f);
      kotak(0, y, W, 7, '#6d6a68');
    },
    tulisTahun = (e, x = 70, y = 150) => teks(e, x, y, 92, '#f6f2e8', 'left'),
    v = kurangi ? 0.35 : 1,
    g = t * 150 * v,
    a = g / 33;
  c.save();
  c.globalAlpha = 1;
  if (bab === 0) {
    langit('#2f3e4a', '#e0a86a');
    bulat(980, 380, 90, 'rgba(255,225,170,.9)');
    bukit(470, 130, '#3c4a40', 80);
    bukit(540, 90, '#2c3830', 400);
    rel(610, g);
    let x = -420 + hal(t / 6) * 1010;
    gerbong(x - 450, 610, 1.05, a);
    lok(x, 610, 1.05, a);
    teks('MAK ITAM', 640, 205, 130);
    teks('Kisah kereta batu bara Sawahlunto', 640, 262, 40, '#f6e3bd', 'center', 500);
  } else if (bab === 1) {
    langit('#8fb0bd', '#efe0b8');
    bukit(330, 170, '#7d9488', t * 4);
    bukit(430, 130, '#5f7a5c', 300 + t * 7);
    bukit(540, 70, '#4b6447', 700 + t * 11);
    kotak(0, 560, W, 160, '#6a5138');
    c.fillStyle = '#1c1a19';
    c.beginPath();
    c.moveTo(0, 625);
    for (let x = 0; x <= W; x += 40) c.lineTo(x, 612 + Math.sin(x * 0.012) * 14);
    for (let x = W; x >= 0; x -= 40) c.lineTo(x, 672 + Math.sin(x * 0.012 + 0.6) * 14);
    c.fill();
    for (let i = 0; i < 34; i++) {
      let x = (i * 173) % W,
        q = 0.35 + 0.65 * Math.abs(Math.sin(T * 1.7 + i));
      bulat(x, 640 + ((i * 7) % 22) - 8, 2.6, `rgba(220,225,235,${q * hal((t - 2) / 3)})`);
    }
    c.save();
    c.translate(300 + hal(t / 7) * 170, 560);
    let k = Math.sin(T * 5) * (t < 7 ? 1 : 0);
    c.strokeStyle = '#2b2725';
    c.lineWidth = 13;
    c.lineCap = 'round';
    for (let e of [-1, 1]) {
      c.beginPath();
      c.moveTo(0, -62);
      c.lineTo(e * k * 17, 0);
      c.stroke();
    }
    kotak(-19, -132, 38, 76, '#c9b48c');
    c.beginPath();
    c.moveTo(14, -120);
    c.lineTo(42, -82);
    c.stroke();
    c.strokeStyle = '#5c4630';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(42, -120);
    c.lineTo(42, 0);
    c.stroke();
    bulat(0, -150, 18, '#d3a27c');
    kotak(-31, -168, 62, 8, '#8b6b42');
    kotak(-17, -186, 34, 20, '#8b6b42');
    c.restore();
    tulisTahun('1868');
    teks('Batu bara Ombilin', 74, 200, 36, '#2b2927', 'left', 600);
  } else if (bab === 2) {
    kotak(0, 0, W, H, '#e9dfc6');
    c.fillStyle = '#a9c4c8';
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(250, 0);
    c.bezierCurveTo(210, 180, 330, 330, 350, 470);
    c.bezierCurveTo(370, 570, 420, 640, 440, H);
    c.lineTo(0, H);
    c.fill();
    c.fillStyle = '#a9c4c8';
    c.beginPath();
    c.ellipse(700, 330, 28, 74, -0.35, 0, TAU);
    c.fill();
    teks('Danau Singkarak', 745, 300, 22, '#5f7f85', 'left', 500);
    teks('Samudra Hindia', 130, 420, 30, '#5f7f85', 'center', 500);
    for (let i = 0; i < 13; i++) {
      let x = 440 + i * 49,
        y = 170 + ((i * 37) % 120) + i * 9;
      c.fillStyle = 'rgba(140,125,95,.3)';
      c.beginPath();
      c.moveTo(x - 34, y + 30);
      c.lineTo(x, y - 26);
      c.lineTo(x + 34, y + 30);
      c.fill();
    }
    let p = [
        [372, 560, 'Emmahaven (Teluk Bayur)', 18, 30],
        [395, 500, 'Padang', -22, 4],
        [470, 330, 'Kayu Tanam', -22, 4],
        [610, 215, 'Padang Panjang', 0, -24],
        [655, 400, 'Batu Tabal', -22, 24],
        [770, 505, 'Solok', 0, 44],
        [985, 520, 'Muaro Kalaban', 0, 48],
        [1040, 440, 'Sawahlunto', 20, -14],
      ],
      seg = [
        [1, 2, 2.2, 4],
        [2, 3, 4, 5.4],
        [3, 4, 6.4, 7.2],
        [4, 5, 7.2, 8],
        [5, 6, 8, 9.6],
        [0, 1, 8.2, 9.2],
        [6, 7, 10.8, 12.4],
      ];
    c.lineCap = 'round';
    for (let [a, b, x, y] of seg) {
      let q = hal((t - x) / (y - x)),
        [r, s] = p[a],
        [u, w] = p[b];
      if (q <= 0) continue;
      c.strokeStyle = '#2b2927';
      c.lineWidth = 11;
      c.beginPath();
      c.moveTo(r, s);
      c.lineTo(r + (u - r) * q, s + (w - s) * q);
      c.stroke();
      c.strokeStyle = '#e9dfc6';
      c.lineWidth = 4;
      c.setLineDash([12, 12]);
      c.stroke();
      c.setLineDash([]);
    }
    for (let [x, y, e, r, s] of p) {
      let q = e === 'Sawahlunto';
      bulat(x, y, q ? 15 : 10, q ? '#8f2a22' : '#2b2927');
      bulat(x, y, q ? 7 : 4, '#f6f2e8');
      teks(e, x + r, y + s, q ? 34 : 23, q ? '#8f2a22' : '#2b2927', r > 0 ? 'left' : r < 0 ? 'right' : 'center', q ? 700 : 600);
    }
    teks(t < 4 ? '1887' : t < 8 ? '1891' : t < 10.8 ? '1892' : '1894', 1210, 120, 104, '#8f2a22', 'right');
    teks('Peta skema, tidak berskala', 1210, 690, 20, '#8b7f69', 'right', 500);
  } else if (bab === 3) {
    langit('#9fb9bd', '#e6dfc0');
    bukit(330, 150, '#7f9a80', t * 9);
    bukit(450, 120, '#63805f', 500 + t * 14);
    c.save();
    c.translate(640, 470);
    c.rotate(-0.13);
    c.translate(-640, -470);
    kotak(-200, 470, 1700, 500, '#7b6a53');
    kotak(-200, 462, 1700, 8, '#6d6a68');
    lok(560, 462, 1.02, a * 0.55, 0.8, 0);
    c.restore();
    c.save();
    c.beginPath();
    c.arc(1015, 410, 215, 0, TAU);
    c.fillStyle = '#f6f2e8';
    c.fill();
    c.lineWidth = 12;
    c.strokeStyle = '#8f2a22';
    c.stroke();
    c.clip();
    let s = t * 58 * v,
      n = 14,
      R = 104,
      P = (TAU * R) / n;
    c.fillStyle = '#6d6a68';
    for (let x = 780 - (((s % P) + P) % P); x < 1260; x += P) c.fillRect(x + P * 0.06, 512, P * 0.42, 34);
    kotak(780, 540, 480, 40, '#54504c');
    c.save();
    c.translate(1015, 412);
    c.rotate(s / R);
    c.fillStyle = '#2b2827';
    for (let i = 0; i < n; i++) {
      c.save();
      c.rotate((i * TAU) / n);
      c.beginPath();
      c.moveTo(-14, -R + 4);
      c.lineTo(-8, -R - 26);
      c.lineTo(8, -R - 26);
      c.lineTo(14, -R + 4);
      c.fill();
      c.restore();
    }
    c.beginPath();
    c.arc(0, 0, R, 0, TAU);
    c.fill();
    for (let i = 0; i < 6; i++) {
      c.save();
      c.rotate((i * TAU) / 6);
      bulat(0, -62, 19, '#f6f2e8');
      c.restore();
    }
    bulat(0, 0, 22, '#a5352b');
    c.restore();
    c.restore();
    teks('roda gigi lokomotif', 1015, 170, 30, '#2b2927', 'center', 600);
    teks('gigi baja di tengah rel', 1015, 664, 30, '#f6f2e8', 'center', 600);
    teks('Rel bergigi', 70, 130, 76, '#2b2927', 'left');
  } else if (bab === 4) {
    let q = hal((t - 3) / 3);
    langit('#a9bdb5', '#e8dfbd');
    bukit(300, 60, '#5c7857', 200);
    kotak(0, 300, W, 420, '#5c7857');
    kotak(0, 612, W, 108, '#8d8172');
    c.fillStyle = '#8c8578';
    c.beginPath();
    c.moveTo(400, 620);
    c.lineTo(400, 390);
    c.arc(640, 390, 240, Math.PI, 0);
    c.lineTo(880, 620);
    c.fill();
    for (let i = 0; i < 13; i++) {
      let e = Math.PI + ((i + 0.5) * Math.PI) / 13;
      c.strokeStyle = '#6f695e';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(640 + Math.cos(e) * 188, 390 + Math.sin(e) * 188);
      c.lineTo(640 + Math.cos(e) * 240, 390 + Math.sin(e) * 240);
      c.stroke();
    }
    c.fillStyle = '#0f0e0e';
    c.beginPath();
    c.moveTo(452, 620);
    c.lineTo(452, 390);
    c.arc(640, 390, 188, Math.PI, 0);
    c.lineTo(828, 620);
    c.fill();
    c.strokeStyle = '#6d6a68';
    c.lineWidth = 9;
    for (let e of [-1, 1]) {
      c.beginPath();
      c.moveTo(640 + e * 10, 520);
      c.lineTo(640 + e * 190, H);
      c.stroke();
    }
    for (let i = 0; i < 7; i++) {
      let e = ((i + t * 1.3 * v) % 7) / 7,
        y = 520 + e * e * 200,
        w = 30 + e * e * 400;
      kotak(640 - w / 2, y, w, 5 + e * 10, '#54483c');
    }
    let r = 8 + q * 112;
    c.fillStyle = `rgba(255,228,160,${0.16 + q * 0.2})`;
    c.beginPath();
    c.moveTo(640, 470);
    c.lineTo(640 - 360 * q - 40, H);
    c.lineTo(640 + 360 * q + 40, H);
    c.fill();
    if (q > 0.05) {
      let s = q;
      c.save();
      c.translate(640, 560);
      c.scale(s, s);
      kotak(-120, -60, 240, 62, '#a5352b');
      bulat(0, -150, 112, '#232120');
      bulat(0, -150, 86, '#343130');
      kotak(-26, -330, 52, 80, '#1a1918');
      kotak(-150, -190, 40, 120, '#2b2827');
      kotak(110, -190, 40, 120, '#2b2827');
      c.restore();
      for (let i = 0; i < 7; i++) {
        let e = (T * 0.5 + i / 7) % 1;
        bulat(640 + Math.sin(i * 2) * 50 * e, 560 - 330 * q - e * 80, 24 + e * 70, `rgba(225,222,212,${0.4 * (1 - e) * q})`);
      }
    }
    bulat(640, 560 - 150 * q - (q > 0.05 ? 95 * q : 60), 10 + q * 18, '#fff0c0');
    bulat(640, 560 - 150 * q - (q > 0.05 ? 95 * q : 60), r, 'rgba(255,235,180,.22)');
    teks('Lubang Kalam', 640, 78, 64, '#2b2927');
    teks('828 meter menurut CNN Indonesia, 835 meter menurut Langgam', 640, 120, 26, '#3f4a3a', 'center', 500);
  } else if (bab === 5) {
    langit('#7fa9bd', '#f0ddae');
    let q = hal((t - 6.2) / 2.2);
    c.save();
    c.translate(-q * W, 0);
    bukit(400, 140, '#6f8a6d', t * 14);
    c.save();
    c.beginPath();
    c.rect(0, 0, W, H);
    c.clip();
    bukit(520, 80, '#55704f', 600 + t * 30);
    rel(600, g);
    let x = 700 + t * 30;
    for (let i = 0; i < 4; i++) bak(x - 370 - i * 232, 600, 1, a * 1.5);
    lok(x, 600, 1, a, 1, 0);
    c.restore();
    c.translate(W, 0);
    kotak(0, 0, W, H, '#a9c9d0');
    kotak(0, 400, W, 320, '#4f8494');
    for (let i = 0; i < 40; i++) kotak((i * 137 + T * 18) % W, 420 + ((i * 31) % 290), 46, 3, 'rgba(255,255,255,.35)');
    c.save();
    c.translate(800, 470 + Math.sin(T * 1.2) * 5);
    c.fillStyle = '#2b2927';
    c.beginPath();
    c.moveTo(-330, -40);
    c.lineTo(350, -40);
    c.lineTo(290, 70);
    c.lineTo(-290, 70);
    c.fill();
    kotak(-310, 48, 620, 16, '#8f2a22');
    kotak(-120, -120, 190, 80, '#f6f2e8');
    for (let i = 0; i < 5; i++) kotak(-104 + i * 36, -98, 20, 24, '#465257');
    kotak(-30, -210, 44, 92, '#d9a514');
    kotak(-30, -210, 44, 20, '#2b2927');
    kotak(180, -190, 8, 150, '#54504c');
    kotak(-230, -180, 8, 140, '#54504c');
    asap(-8, -214, 0.9, 0.6, '90,88,84');
    c.restore();
    kotak(0, 520, 420, 200, '#8c8578');
    kotak(0, 512, 420, 14, '#6f695e');
    bak(180, 512, 1, 0);
    for (let i = 0; i < 26; i++) {
      let e = (T * 0.8 + i / 26) % 1;
      bulat(300 + e * 250, 400 - Math.sin(e * 2.6) * 70 + e * 30, 5, '#161514');
    }
    c.strokeStyle = '#54504c';
    c.lineWidth = 16;
    c.beginPath();
    c.moveTo(270, 512);
    c.lineTo(290, 390);
    c.lineTo(560, 420);
    c.stroke();
    c.restore();
    teks(q < 0.5 ? 'Sawahlunto' : 'Emmahaven, kini Teluk Bayur', 70, 125, 54, '#f6f2e8', 'left');
    teks(`± ${Math.round(155 * hal(t / 9))} km`, 1210, 125, 54, '#f6f2e8', 'right');
  } else if (bab === 6) {
    kotak(0, 0, W, H, '#e4d9bd');
    kotak(0, 585, W, 135, '#cbbd9b');
    rel(560, g * 0.35);
    lok(620, 560, 1.62, a * 0.3, 0.7);
    let q = [
      [2, 'Tungku dan ketel uap', 820, 250, 960, 110],
      [4.2, 'Lima gandar roda penggerak', 490, 540, 330, 660],
      [6.4, 'Panjang 10,2 meter', 1002, 575, 840, 660],
      [8.6, '750 tenaga kuda', 905, 498, 1090, 415],
    ];
    for (let [e, r, x, y, s, u] of q) {
      let o = hal((t - e) / 0.8);
      if (!o) continue;
      c.globalAlpha = o;
      c.strokeStyle = '#8f2a22';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(s, u - (u > y ? 34 : -12));
      c.stroke();
      bulat(x, y, 8, '#8f2a22');
      c.font = '600 30px "Zilla Slab", serif';
      let w = c.measureText(r).width;
      kotak(s - w / 2 - 16, u - 34, w + 32, 48, '#f6f2e8');
      teks(r, s, u, 30, '#2b2927', 'center', 600);
      c.globalAlpha = 1;
    }
    if (t > 6.4) {
      c.strokeStyle = '#8f2a22';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(215, 575);
      c.lineTo(1025, 575);
      for (let e of [215, 1025]) (c.moveTo(e, 561), c.lineTo(e, 589));
      c.stroke();
    }
    teks('E1060', 60, 120, 96, '#8f2a22', 'left');
    teks('Buatan Jerman, 1965', 64, 166, 32, '#2b2927', 'left', 600);
  } else if (bab === 7) {
    let i = [
        [0, '1980-an', 'Diesel menggantikan uap'],
        [4, '1988', 'Dibawa ke museum Ambarawa'],
        [8, 'Des 2007', 'Pulang ke Sawahlunto'],
        [12, 'Feb 2009', 'Menjadi kereta wisata'],
      ],
      k = t < 4 ? 0 : t < 8 ? 1 : t < 12 ? 2 : 3,
      o = hal((t - i[k][0]) / 0.7);
    langit(k < 2 ? '#7e8488' : '#7fa9bd', k < 2 ? '#c9c2b2' : '#f3dfae');
    bukit(430, 120, k < 2 ? '#6c726c' : '#66835f', t * 6 * (k === 1 ? 1 : -1) + 500);
    bukit(530, 70, k < 2 ? '#565c56' : '#4e6b49', 900);
    rel(610, k === 3 ? g * 0.6 : 0);
    if (k === 0) {
      let x = -300 + t * 430;
      c.save();
      c.globalAlpha = 0.55;
      lok(420, 610, 0.95, 0, 0);
      c.restore();
      c.save();
      c.translate(x, 610);
      kotak(-220, -170, 440, 122, '#c8502f');
      kotak(-220, -120, 440, 16, '#f6f2e8');
      for (let e of [-190, 150]) kotak(e, -156, 46, 34, '#2f3a40');
      for (let e of [-150, -95, 95, 150]) roda(e, -22, 22, t * 9, '#1d1b1a', '#6b6660');
      c.restore();
    } else if (k === 1 || k === 2) {
      let e = k === 1 ? 1 : -1,
        x = 640 + e * ((t - i[k][0]) / 4 - 0.5) * 820;
      c.save();
      c.translate(x, 560);
      c.fillStyle = '#54504c';
      c.fillRect(-330, 30, 660, 18);
      for (let e of [-280, -230, -180, 130, 180, 230, 280]) bulat(e, 54, 20, '#1d1b1a');
      c.save();
      c.scale(-e, 1);
      kotak(-450, -60, 110, 100, k === 1 ? '#5b7284' : '#3f8f7c');
      kotak(-440, -50, 46, 40, '#cfe0e4');
      bulat(-400, 54, 20, '#1d1b1a');
      c.restore();
      c.restore();
      lok(x, 590, 0.95, 0, 0);
    } else {
      let x = 560 + (t - 12) * 50;
      gerbong(x - 420, 610, 0.98, a * 0.6);
      lok(x, 610, 0.98, a * 0.6);
    }
    c.globalAlpha = o;
    teks(i[k][1], 640, 150, 104);
    teks(i[k][2], 640, 205, 40, '#f6f2e8', 'center', 600);
    c.globalAlpha = 1;
    for (let e = 0; e < 4; e++) {
      bulat(520 + e * 80, 250, e === k ? 13 : 8, e <= k ? '#d9a514' : 'rgba(246,242,232,.5)');
    }
  } else if (bab === 8) {
    langit('#6fa3bf', '#ffe6ad');
    bulat(1060, 190, 64, '#fff3cf');
    bukit(400, 140, '#6e8f67', t * 12);
    bukit(510, 90, '#547a4f', 500 + t * 24);
    for (let i = 0; i < 9; i++) {
      let x = ((((i * 190 - t * 52 * v) % 1710) + 1710) % 1710) - 200;
      kotak(x, 520, 92, 56, '#f6f2e8');
      c.fillStyle = '#a8523f';
      c.beginPath();
      c.moveTo(x - 12, 522);
      c.lineTo(x + 46, 486);
      c.lineTo(x + 104, 522);
      c.fill();
      kotak(x + 16, 536, 18, 22, '#465257');
      kotak(x + 56, 536, 18, 22, '#465257');
    }
    rel(600, g);
    let x = 760 + Math.sin(t * 0.5) * 30;
    gerbong(x - 450, 600, 1.05, a);
    gerbong(x - 862, 600, 1.05, a);
    lok(x, 600, 1.05, a);
    teks('Desember 2022', 70, 130, 82, '#f6f2e8', 'left');
    teks('Sawahlunto – Muaro Kalaban, 4 km', 74, 182, 36, '#f6f2e8', 'left', 600);
  } else {
    kotak(0, 0, W, H, '#2b2927');
    teks('Terima kasih sudah naik', 640, 230, 78);
    teks('Sumber: UNESCO · Wikipedia (E10, SSS) · CNN Indonesia · detikFinance · Kompas · Langgam', 640, 320, 27, '#d3cab8', 'center', 500);
    teks('Film ini animasi, bukan rekaman arsip. Bentuk kereta dan pemandangan disederhanakan.', 640, 366, 27, '#d3cab8', 'center', 500);
    rel(600, g * 0.4, '#1c1a19');
    lok(640, 600, 0.8, a * 0.4);
  }
  let pd = FILM_BAB[bab].d,
    f = Math.max(1 - t / 0.5, 0);
  if (f) {
    c.fillStyle = `rgba(20,18,17,${f})`;
    c.fillRect(0, 0, W, H);
  }
  c.restore();
}

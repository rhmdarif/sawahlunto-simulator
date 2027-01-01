// Lalu lintas dan warga. Hanya yang dekat pemain yang dihidupkan; yang tertinggal jauh dipindah ke tempat lain di luar pandangan.
import * as THREE from 'three';
import P from './peta-data.js';
import { tinggi, terhalangAlam, diAspal, pasang, pijak, diDek } from './kota.js';
import { dari } from './tempat.js';
import { buatJaringan, lajur, lanjut, belokan, SATU_ARAH } from './jalur.js';
import { buatKeramaian3D, UKURAN, JARAK_RODA } from './orang.js';

const W = (a) => a.map((c) => new THREE.Color(c)), pilih = (a) => a[Math.floor(Math.random() * a.length)], antara = (a, b) => a + Math.random() * (b - a);
const sudut = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const CAT = { mobil: W(['#d9d9d4', '#2f3336', '#8d9296', '#7d2320', '#31506b', '#e6e2d6']), angkot: W(['#2f6b4a', '#b5802a', '#355f8c']), pikap: W(['#dcdad2', '#39424a', '#5d6f52']), motor: W(['#23282c', '#a2241f', '#1f5f78', '#d8d5cb']), sepeda: W(['#ffffff']) };
const BAJU = W(['#c9583f', '#e6dcc3', '#3e6d8e', '#6d8a4e', '#d9a441', '#7a4a6b', '#f0ece2', '#4b5a63', '#b9766a', '#2f4d43']), CELANA = W(['#3a3f47', '#5a4a3a', '#2b2d33', '#6d6555', '#40506a']), KULIT = W(['#a9714c', '#b98058', '#8f5d3d']), TUTUP = W(['#e9dfca', '#8f2a22', '#36566b', '#5f6f49', '#caa15a', '#c8909a', '#2d2f36']);
const LAJU = { mobil: [6.5, 9], angkot: [6, 8], pikap: [6, 7.5], motor: [7, 11], sepeda: [3.2, 4.4] };
const rupa = () => {
  const r = Math.random(), kerudung = r < 0.38;
  return { baju: pilih(BAJU), celana: pilih(CELANA), kulit: pilih(KULIT), tutup: pilih(TUTUP), kerudung, rok: kerudung && Math.random() < 0.6, panjang: kerudung || Math.random() < 0.25, topi: r > 0.8, tinggi: antara(0.92, 1.04) };
};

const utama = (no, w) => w > 6 || no === 1 || no === 2; // jalan besar dan Jl. A. Yani lebih ramai

// Peredam kendaraan: tinggi dari dua gandar, goncangan kecil disaring.
function pegas(k, dt, muka, belakang, h) {
  const y = (muka + belakang) / 2 + Math.max(0.02, Math.min(0.16, k.naikTuju ?? 0.12)), tanjak = Math.atan2(muka - belakang, h * 2);
  if (k.yHalus === undefined || Math.abs(k.yHalus - y) > 1.2) { k.yHalus = y; k.tanjak = tanjak; }
  const s = 1 - Math.exp(-dt * 9);
  k.yHalus += (y - k.yHalus) * s; k.yHalus = Math.max(y - 0.1, Math.min(y + 0.1, k.yHalus));
  k.tanjak += (tanjak - k.tanjak) * s; k.y = k.yHalus;
}

export function buatKeramaian(scene, { dunia, penjaga, main, camera, kendara, sentuh, batas, klakson, bunyiLalu, arah }) {
  const nKendaraan = sentuh ? 14 : 28, nPejalan = sentuh ? 12 : 26, gambar = buatKeramaian3D(scene, 96), depan = new THREE.Vector3();
  const jauh = (x, z) => Math.hypot(x - main.x, z - main.z);
  // Boleh muncul di sini? Di belakang kamera, atau cukup jauh di depannya.
  const tersembunyi = (x, z, dekat, nyata) => { const dx = x - camera.position.x, dz = z - camera.position.z, d = Math.hypot(dx, dz); return d > nyata || (d > dekat && (dx * depan.x + dz * depan.z) / d < 0.25); };
  // Permukaan jalan digambar sedikit di atas tanah; selisihnya dicari dengan sinar beberapa kali sedetik saja.
  const napak = (o, dt) => {
    const t = pijak(o.x, o.z, o.y ?? 99); o.cek = (o.cek ?? 0) - dt;
    if (o.cek < 0 && jauh(o.x, o.z) < 60) { o.cek = 0.25 + Math.random() * 0.1; const h = penjaga.lantai.sinar(o.x, t + 0.6, o.z, 0, -1, 0, 0.8); o.naikTuju = h < 0.8 ? 0.6 - h : 0; o.naik ??= o.naikTuju; }
    o.naik = (o.naik ?? 0.12) + ((o.naikTuju ?? 0.12) - (o.naik ?? 0.12)) * Math.min(1, dt * 12); o.y = t + o.naik;
  };

  // ---------- kendaraan ----------
  const J = buatJaringan(batas), tepi = { motor: 0.35, sepeda: 0.7 };
  // Lajur menghindari benda diam (tiang, mobil parkir); yang tetap terhalang tidak dilewati.
  const buntu = new Set();
  J.ruas.forEach((r, n) => { for (const a of [1, -1]) { for (const t of [0, ...Object.values(tepi)]) lajur(r, a, Math.max(0, Math.min(t, r.w / 4 - 0.55)), (x, z) => dunia.kena(x, z, t ? 0.45 : 0.9)); if (r.buntu?.[a] || (SATU_ARAH[r.no] && SATU_ARAH[r.no] !== a)) buntu.add(`${n},${a}`); } });
  const mulai = J.ruas.flatMap((r, n) => (r.pakai ? [1, -1].flatMap((a) => (buntu.has(`${n},${a}`) ? [] : lajur(r, a).flatMap((p, i, l) => (i % (utama(r.no, r.w) ? 2 : 5) || i > l.length - 3 ? [] : [[n, a, i, ...p]])))) : []));
  const kendaraan = Array.from({ length: nKendaraan }, (_, i) => ({ id: i, jenis: ['motor', 'mobil', 'motor', 'angkot', 'mobil', 'motor', 'sepeda', 'motor', 'pikap', 'mobil'][i % 10], hidup: false }));
  const ambil = (r, a, t) => lajur(r, a, Math.max(0, Math.min(t, r.w / 4 - 0.55)));
  const tambahJalur = (k) => {
    let e; for (let i = 0; i < 6; i++) { e = lanjut(J, k.ruas); if (!buntu.has(e.join())) break; }
    const a = ambil(J.ruas[k.ruas[0]], k.ruas[1], k.tepi), b = ambil(J.ruas[e[0]], e[1], k.tepi); k.jalur.push(...belokan(a, b), ...b); k.ruas = e;
  };
  // Titik di jalur, s meter dari awal. Titik jalur berjarak hampir sama, jadi cukup melangkah maju dari titik terakhir.
  const di = (k, s) => {
    let i = k.i, t = s + k.sisa; const p = k.jalur;
    while (i > 0 && t < 0) { i--; t += Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); }
    for (; i < p.length - 2; i++) { const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); if (t <= l) break; t -= l; }
    const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) || 1, f = t / l; return [p[i][0] + (p[i + 1][0] - p[i][0]) * f, p[i][1] + (p[i + 1][1] - p[i][1]) * f, i, t];
  };
  const lingkar = (k) => { const si = Math.sin(k.yaw), co = Math.cos(k.yaw); k.badan = UKURAN[k.jenis][0].map((o) => [k.x + si * o, k.z + co * o]); };
  // Di pinggir kota jalannya sedikit, jadi kendaraannya juga dikurangi supaya tidak macet.
  const panjangRuas = J.ruas.filter((r) => r.pakai).flatMap((r) => lajur(r, 1).filter((_, i) => i % 4 === 0));
  let muat = 0, hitungUlang = 0;
  const cukup = () => kendaraan.reduce((n, k) => n + k.hidup, 0) >= muat;
  function lahir(k, awal) {
    k.hidup = false; if (cukup()) return;
    for (let n = 0; n < 30; n++) {
      const [r, a, i, x, z] = pilih(mulai), d = jauh(x, z);
      if (diDek(x, z, 99) || d > 180 || (awal ? d < 12 : !tersembunyi(x, z, 55, 150)) || kendaraan.some((o) => o.hidup && Math.hypot(o.x - x, o.z - z) < 20)) continue;
      k.tepi = tepi[k.jenis] || 0; k.ruas = [r, a]; k.jalur = [...ambil(J.ruas[r], a, k.tepi)]; k.i = Math.min(i, k.jalur.length - 2); k.sisa = 0; tambahJalur(k);
      Object.assign(k, { hidup: true, warna: pilih(CAT[k.jenis]), rupa: rupa(), maks: antara(...LAJU[k.jenis]), laju: 4, tunggu: 0, tembus: 0, putar: 0, miring: 0, tanjak: 0, naik: undefined, naikTuju: undefined, yHalus: undefined, cek: 0, bunyi: 0 });
      const q = di(k, 0.5); k.yaw = Math.atan2(x - q[0], z - q[1]); k.x = x; k.z = z; k.y = tinggi(x, z); lingkar(k); return;
    }
    k.hidup = false;
  }
  function kemudi(k, dt) {
    while (k.jalur.length - k.i < 26) tambahJalur(k);
    if (k.i > 40) { k.jalur.splice(0, k.i - 6); k.i = 6; }
    const r = UKURAN[k.jenis][1], moncong = UKURAN[k.jenis][0].at(-1) + r, lihat = 5 + moncong + (k.laju * k.laju) / 5;
    let ruang = 99, olehPemain = false; k.tembus -= dt;
    const lawan = []; for (const o of kendaraan) if (o !== k && o.hidup && k.tembus <= 0 && Math.hypot(o.x - k.x, o.z - k.z) < lihat + 4) {
      const c = Math.cos(o.yaw - k.yaw); if (c < 0.6 && o.id > k.id && o.laju > 0.3) continue; // bersilangan: nomor kecil jalan dulu, kecuali jalannya sudah tertutup
      const depanku = -(o.x - k.x) * Math.sin(k.yaw) - (o.z - k.z) * Math.cos(k.yaw);
      if (c >= 0.6 && (depanku < -0.1 || (depanku < 0.1 && o.id > k.id))) continue; // searah: yang di belakang yang mengalah
      lawan.push([o, c >= 0.6 ? 0 : moncong - 0.4]);
    }
    const pemain = Math.hypot(main.x - k.x, main.z - k.z) < lihat + 4 && main.mode !== 'mulai' && Math.abs(main.y - k.y) < 2.5;
    if (lawan.length || pemain) for (let s = 0; s < lihat; s += 0.9) {
      const [x, z] = di(k, s);
      if (pemain && s > moncong - 1 && Math.hypot(main.x - x, main.z - z) < r + (kendara.jenis ? 0.75 : 0.65)) { ruang = s - moncong; olehPemain = true; break; }
      if (lawan.some(([o, dari]) => s >= dari && o.badan.some(([a, b]) => Math.hypot(a - x, b - z) < r + UKURAN[o.jenis][1] + 0.1))) { ruang = s - moncong; break; }
    }
    const a = di(k, 1), b = di(k, 7), c = di(k, 2.5), d = di(k, 8.5), belok = Math.abs(sudut(Math.atan2(d[0] - b[0], d[1] - b[1]) - Math.atan2(c[0] - a[0], c[1] - a[1])));
    const tuju = Math.max(0, Math.min(k.maks * (1 - 0.72 * Math.min(1, belok / 1.1)), ruang > 90 ? 99 : (ruang - 1.4) * 1.1));
    k.laju = Math.max(0, k.laju + THREE.MathUtils.clamp(tuju - k.laju, -9 * dt, 2.4 * dt));
    if (ruang < 0.7) k.laju = 0;
    k.tunggu = k.laju < 0.3 ? k.tunggu + dt : 0; k.bunyi -= dt;
    if (k.tunggu > 1.5 && olehPemain && k.bunyi < 0 && k.jenis !== 'sepeda') { k.bunyi = 5; klakson(jauh(k.x, k.z), k.jenis === 'motor'); }
    if (k.tunggu > 4 && !olehPemain) { k.tembus = 2.5; k.tunggu = 0; } // jangan sampai saling menunggu selamanya
    const maju = k.laju * dt, p = di(k, maju); k.i = p[2]; k.sisa = p[3];
    const h = JARAK_RODA[k.jenis] / 2, m = di(k, h), g = di(k, -h), yaw = Math.atan2(g[0] - m[0], g[1] - m[1]), putaran = dt ? sudut(yaw - k.yaw) / dt : 0; k.yaw = yaw; k.x = p[0]; k.z = p[1];
    napak(k, dt); pegas(k, dt, pijak(m[0], m[1], k.y), pijak(g[0], g[1], k.y), h);
    if (tepi[k.jenis]) { k.miring += (THREE.MathUtils.clamp((k.laju * putaran) / 9.8, -0.4, 0.4) - k.miring) * Math.min(1, dt * 6); k.putar += (maju / 0.33) / 2.4; }
    lingkar(k);
  }

  // ---------- pejalan kaki: potongan trotoar yang bebas halangan ----------
  const bebasOrang = (x, z) => x > batas.x0 + 3 && x < batas.x1 - 3 && z > batas.z0 + 3 && z < batas.z1 - 3 && !dunia.kena(x, z, 0.38) && !terhalangAlam(x, z);
  const trotoar = [];
  P.jalan.forEach(([w, q], no) => {
    if (w < 4) return; const pts = pasang(q);
    for (const sisi of [1, -1]) {
      let kini = [], akhir = null; const tutup = () => { if (kini.length > 14) { kini.ramai = utama(no, w); trotoar.push(kini); } kini = []; akhir = null; };
      for (let i = 1; i < pts.length; i++) {
        const [ax, az] = pts[i - 1], [bx, bz] = pts[i], l = Math.hypot(bx - ax, bz - az); if (!l) continue; const ux = (bx - ax) / l, uz = (bz - az) / l;
        for (let s = 0.5; s < l; s++) {
          const calon = (w >= 5.5 ? [0.6, 0.95, 0.3, 1.3] : [-0.25, 0.35, 0.8]).map((g) => w / 2 + g).filter((g) => akhir === null || Math.abs(g - akhir) < 0.75);
          const g = calon.find((g) => { const x = ax + ux * s + uz * sisi * g, z = az + uz * s - ux * sisi * g; return bebasOrang(x, z) && !diAspal(x, z, no, 0.1) && Math.abs(tinggi(x, z) - tinggi(ax + ux * s, az + uz * s)) < 0.35; }); // trotoar yang jauh lebih tinggi atau rendah dari jalannya dilewati
          if (g === undefined) { tutup(); continue; }
          const p = [ax + ux * s + uz * sisi * g, az + uz * s - ux * sisi * g], e = kini.at(-1);
          if (e) { const d = Math.hypot(p[0] - e[0], p[1] - e[1]); if (d < 0.35) continue; if (d > 2.2 || Math.abs(tinggi(...p) - tinggi(...e)) > 0.5) tutup(); }
          kini.push(p); akhir = g;
        }
      }
      tutup();
    }
  });
  const titikJalan = trotoar.flatMap((t, n) => t.flatMap((p, i) => (i % (t.ramai ? 2 : 6) ? [] : [[n, i, ...p]])));
  const pejalan = Array.from({ length: nPejalan }, () => ({ hidup: false, pose: 'jalan', rupa: rupa(), t: Math.random() * 9, maks: antara(1.05, 1.5), fase: 0, laju: 1, lambai: 0, r: 0.27 }));
  function lahirOrang(o, awal) {
    for (let n = 0; n < 30; n++) {
      const [t, i, x, z] = pilih(titikJalan), d = jauh(x, z);
      if (diDek(x, z, 99) || d > 120 || (awal ? d < 5 : !tersembunyi(x, z, 28, 85)) || pejalan.some((p) => p.hidup && Math.hypot(p.x - x, p.z - z) < 4)) continue;
      const arah = Math.random() < 0.5 ? 1 : -1, l = trotoar[t]; Object.assign(o, { hidup: true, t2: l, i, arah, x, z, y: tinggi(x, z), rupa: rupa(), naik: undefined, naikTuju: undefined, cek: 0, tahan: 0 });
      const q = l[i + arah] || l[i - arah]; o.yaw = Math.atan2(x - q[0], z - q[1]); return;
    }
    o.hidup = false;
  }
  function melangkah(o, dt) {
    let q = o.t2[o.i + o.arah]; if (!q) { o.arah *= -1; q = o.t2[o.i + o.arah]; }
    const dx = q[0] - o.x, dz = q[1] - o.z, d = Math.hypot(dx, dz); if (d < 0.35) { o.i += o.arah; return; }
    const px = main.x - o.x, pz = main.z - o.z, dp = Math.hypot(px, pz), halang = main.mode !== 'mulai' && dp < 1.3 && (px * dx + pz * dz) / (dp * d || 1) > 0.5;
    if (halang) { if ((o.tahan += dt) > 3) { o.arah *= -1; o.i += o.arah; o.i = THREE.MathUtils.clamp(o.i, 0, o.t2.length - 1); o.tahan = 0; } } else o.tahan = 0;
    o.laju += ((halang ? 0 : o.maks) - o.laju) * Math.min(1, dt * 5);
    o.x += (dx / d) * o.laju * dt; o.z += (dz / d) * o.laju * dt; o.fase += o.laju * dt * 2.35;
    o.yaw += sudut(Math.atan2(-dx, -dz) - o.yaw) * Math.min(1, dt * 6);
  }

  // ---------- warga yang berkumpul ----------
  const diam = [];
  const cari = (x, z, r = 0) => { for (let k = 0; k < 40; k++) { const a = k * 2.4, d = r + k * 0.13, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (bebasOrang(px, pz) && !diAspal(px, pz, -1, 0.4) && !diam.some((o) => Math.hypot(o.x - px, o.z - pz) < 0.6)) return [px, pz]; } return null; };
  const kumpul = (x, z, n, alas = 0) => {
    const pusat = cari(x, z); if (!pusat) return;
    const a0 = Math.random() * 6; for (let i = 0; i < n; i++) {
      const a = a0 + (i * Math.PI * 2) / n, p = cari(pusat[0] + Math.cos(a) * 0.75, pusat[1] + Math.sin(a) * 0.75); if (!p) continue;
      const yaw = Math.atan2(p[0] - pusat[0], p[1] - pusat[1]); diam.push({ x: p[0], z: p[1], alas, yaw0: yaw, yaw, pose: 'diam', bicara: n > 1 ? 0.5 + i * 2.3 : 0, rupa: rupa(), t: Math.random() * 9, lambai: 0, laju: 0, r: 0.27 });
    }
  };
  for (const [x, z, n] of [[-60, -190, 3], [-79, -205, 2], [-56, -207, 2], [-92, 20, 2], [40, 235, 2], [8, 108, 3], [30, 200, 2]]) kumpul(x, z, n);
  for (const [t, lx, lz, n, alas] of [['stasiun', -6, 9, 3], ['stasiun', 7, 10, 2], ['masjid', 0, 22, 3], ['gluckauf', 4, 13, 2], ['gereja', 3, 15, 2], ['koperasi', -4, 10, 2], ['gerbang', -1, 6, 2], ['soero', 3, 6, 2], ['kantor', 5, 14, 2], ['infobox', 1, 7, 2], ['ransoem', 3.5, 2, 2, 0.06], ['ransoem', 5, -5, 1, 0.06], ['tungku', 0, 9, 2]]) { const p = dari(t, lx, lz); kumpul(p.x, p.z, n, alas); }
  // Bangku Taman Segitiga, letaknya sama dengan di world.js
  for (const [x, z, r, s] of [[-76, -222, 0.3, 0.4], [-64, -224, 0.3, -0.35], [-74, -190, 1.8, 0.4], [-74, -190, 1.8, -0.4], [-66, -180, 1.8, 0]]) diam.push({ x: x + Math.cos(r) * s + Math.sin(r) * 0.02, z: z - Math.sin(r) * s + Math.cos(r) * 0.02, yaw: r + Math.PI, yaw0: r + Math.PI, pose: 'duduk', rupa: rupa(), t: Math.random() * 9, lambai: 0, r: 0.2 });

  // ---------- sepak bola di Lapangan Ombilin; pemain boleh ikut menendang ----------
  const LAP = { x: 100, z: 20, r: 15 }, bola = { x: LAP.x, z: LAP.z, vx: 0, vz: 0, g: 0 };
  const tim = Array.from({ length: sentuh ? 4 : 6 }, (_, i) => { const a = i * 1.05; return { x: LAP.x + Math.cos(a) * 9, z: LAP.z + Math.sin(a) * 9, ax: Math.cos(a) * 9, az: Math.sin(a) * 9, yaw: 0, pose: 'jalan', rupa: { ...rupa(), kerudung: false, rok: false, topi: false, baju: W([i % 2 ? '#c23a2c' : '#f0ece2'])[0] }, laju: 0, fase: i, t: i, lambai: 0, jeda: 0, r: 0.27 }; });
  function sepakBola(dt) {
    const g = Math.exp(-0.75 * dt); bola.x += bola.vx * dt; bola.z += bola.vz * dt; bola.vx *= g; bola.vz *= g; bola.g += Math.hypot(bola.vx, bola.vz) * dt * 8;
    const keluar = Math.hypot(bola.x - LAP.x, bola.z - LAP.z); if (keluar > LAP.r && (bola.vx * (bola.x - LAP.x) + bola.vz * (bola.z - LAP.z)) > 0) { bola.vx *= -0.5; bola.vz *= -0.5; }
    if (keluar > 40 || (keluar > LAP.r && dunia.kena(bola.x, bola.z, 0.2))) Object.assign(bola, { x: LAP.x, z: LAP.z, vx: 0, vz: 0 });
    const tendang = (tx, tz, v) => { const l = Math.hypot(tx, tz) || 1; bola.vx = (tx / l) * v; bola.vz = (tz / l) * v; };
    if (jauh(bola.x, bola.z) < 0.75) tendang(-Math.sin(arah()), -Math.cos(arah()), 9);
    const kejar = tim.reduce((m, o) => { const d = Math.hypot(o.x - bola.x, o.z - bola.z) + (o.jeda > 0 ? 9 : 0); return d < m[0] ? [d, o] : m; }, [1e9, null])[1];
    for (const o of tim) {
      o.jeda -= dt; o.t += dt; const [tx, tz] = o === kejar ? [bola.x + bola.vx * 0.25, bola.z + bola.vz * 0.25] : [LAP.x + o.ax + (bola.x - LAP.x) * 0.25, LAP.z + o.az + (bola.z - LAP.z) * 0.25], dx = tx - o.x, dz = tz - o.z, d = Math.hypot(dx, dz);
      const v = o === kejar ? 4.2 : Math.min(2.6, d * 0.9), hadap = d > 0.8 || o === kejar ? [dx, dz] : [bola.x - o.x, bola.z - o.z];
      o.laju += ((d > 0.3 ? v : 0) - o.laju) * Math.min(1, dt * 5); if (d > 0.05) { o.x += (dx / d) * o.laju * dt; o.z += (dz / d) * o.laju * dt; } o.fase += o.laju * dt * 2.1;
      o.yaw += sudut(Math.atan2(-hadap[0], -hadap[1]) - o.yaw) * Math.min(1, dt * 7);
      if (o === kejar && Math.hypot(o.x - bola.x, o.z - bola.z) < 0.6) { const k = pilih(tim.filter((p) => p !== o)); tendang(k.x - bola.x + antara(-1.5, 1.5), k.z - bola.z + antara(-1.5, 1.5), antara(6.5, 9.5)); o.jeda = 1.2; }
    }
  }

  // ---------- putaran ----------
  let px = null, pz = null; const semuaOrang = () => [...pejalan.filter((o) => o.hidup), ...diam, ...tim];
  function jalan(dt) {
    camera.getWorldDirection(depan); depan.y = 0; depan.normalize();
    const loncat = px === null || Math.hypot(main.x - px, main.z - pz) > 60; px = main.x; pz = main.z; // baru mulai atau pindah lewat peta
    if (loncat) for (const o of [...kendaraan, ...pejalan]) if (!o.hidup || jauh(o.x, o.z) > 120) { o.hidup = false; }
    let dekat = 99, lajuDekat = 0;
    if ((hitungUlang -= dt) < 0 || loncat) { hitungUlang = 1; muat = Math.round((panjangRuas.filter(([x, z]) => jauh(x, z) < 180).length * 6) / 65); }
    for (const k of kendaraan) {
      if (!k.hidup || jauh(k.x, k.z) > 215) lahir(k, loncat); if (!k.hidup) continue;
      kemudi(k, dt); const d = jauh(k.x, k.z); if (d < dekat && k.jenis !== 'sepeda') { dekat = d; lajuDekat = k.laju; }
      gambar.kendaraan(k);
    }
    bunyiLalu(main.mode === 'mulai' ? 99 : dekat, lajuDekat);
    for (const o of pejalan) { if (!o.hidup || jauh(o.x, o.z) > 135) lahirOrang(o, loncat); if (o.hidup) { o.t += dt; melangkah(o, dt); napak(o, dt); } }
    if (jauh(LAP.x, LAP.z) < 150) { sepakBola(dt); for (const o of tim) napak(o, dt); gambar.bolaKaki(bola.x, tinggi(bola.x, bola.z), bola.z, bola.g); }
    for (const o of semuaOrang()) {
      const d = jauh(o.x, o.z); if (d > 135) continue;
      o.lambai -= dt; if (o.pose !== 'jalan') { o.t += dt; if (o.alas) o.y = tinggi(o.x, o.z) + o.alas; else napak(o, dt); }
      const lihat = d < 5 && main.mode !== 'mulai', ke = Math.atan2(o.x - main.x, o.z - main.z);
      if (o.pose === 'diam') o.yaw += sudut((d < 2.8 && lihat ? ke : o.yaw0) - o.yaw) * Math.min(1, dt * 4);
      const s = sudut(ke - o.yaw); o.tengok = (o.tengok || 0) + ((lihat && Math.abs(s) < 1.7 ? THREE.MathUtils.clamp(s, -1.1, 1.1) : 0) - (o.tengok || 0)) * Math.min(1, dt * 5);
      gambar.orang(o);
    }
    gambar.selesai();
  }
  // Menahan pemain, kecuali kalau langkahnya justru menjauh, supaya tidak pernah terjebak.
  function kena(x, z, r, x0, z0) {
    const tahan = (a, b, rr) => { const d = Math.hypot(x - a, z - b); return d < rr && d < Math.hypot(x0 - a, z0 - b) - 1e-6; };
    for (const k of kendaraan) if (k.hidup && Math.abs(k.x - x) < 4 && Math.abs(k.z - z) < 4 && k.badan.some(([a, b]) => tahan(a, b, r + UKURAN[k.jenis][1]))) return true;
    for (const l of [pejalan, diam, tim]) for (const o of l) if (o.hidup !== false && Math.abs(o.x - x) < 1 && Math.abs(o.z - z) < 1 && tahan(o.x, o.z, r + o.r)) return true;
    return false;
  }
  const terdekat = (r) => { let m = null; for (const l of [pejalan, diam]) for (const o of l) if (o.hidup !== false) { const d = jauh(o.x, o.z); if (d < r && Math.abs((o.y ?? main.y) - main.y) < 2) { r = d; m = o; } } return m; };
  return { jalan, kena, terdekat, kendaraan, pejalan, diam, tim, bola, trotoar, buntu, J, titikMulai: mulai.length };
}

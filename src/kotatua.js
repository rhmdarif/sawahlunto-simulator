// Rupa jalan dan bangunan kota tua di luar empat kawasan utama, menurut Google Street View (Februari 2025; gang Tanah Lapang
// dan halaman silo memakai foto 2019 dan 2015 karena tidak ada yang lebih baru) dan citra satelit.
// Letak dari OpenStreetMap; tinggi, jumlah, dan rincian ditaksir dari foto. Iklan, spanduk, dan orang tidak ditiru.
import * as THREE from 'three';
import P from './peta-data.js';
import { M } from './materials.js';
import { tinggi, tree, palm, diJalan, diAspal, jarakSungai, kulit, hampar, pasang } from './kota.js';
import { diRuas } from './ruas.js';

const LAPANGAN = [[65, -57], [134, -61], [136, 44], [67, 44]];
const dalam = (q, x, z) => q.reduce((d, [ax, az], i) => { const [cx, cz] = q[(i + 1) % q.length]; return (cz > z) !== (az > z) && x < ((ax - cx) * (z - cz)) / (az - cz) + cx ? !d : d; }, false);
const DEKPASAR = [[48, 232], [58, 276], [60.6, 284]]; // sumbu pelataran layang di antara Jl. A. Yani dan Jl. Yos Sudarso
export const diKotaTua = (x, z) => dalam(LAPANGAN, x, z) || (z > 226 && z < 292 && x > 40 && x < 68) || (Math.hypot(x + 205, z + 192) < 20);

// fn(x, z, i, panjang) tiap `jarak` meter di sisi garis; bingkai lokal +x searah garis, +z ke kanannya.
function sepanjang(b, pts, o, jarak, fn, syarat = () => true) {
  let sisa = jarak / 2, no = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], [cx, cz] = pts[i], l = Math.hypot(cx - ax, cz - az) || 1e-6, ux = (cx - ax) / l, uz = (cz - az) / l, rot = Math.atan2(-uz, ux);
    let s = sisa;
    for (; s < l; s += jarak) { const x = ax + ux * s - uz * o, z = az + uz * s + ux * o; no++; if (syarat(x, z)) b.at(x, z, rot, () => fn(x, z, no, jarak * 1.04), tinggi(x, z)); }
    sisa = s - l;
  }
}
const batang = (b, mat, t, p, q) => {
  const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), l = d.length();
  b.add(mat, new THREE.BoxGeometry(t, t, l).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.divideScalar(l))), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2);
};

// ---------- bangunan dengan pola khusus ----------
const panjangnya = ([x, z, w, d, a]) => (w > d ? [x, z, -a, w, d] : [x, z, -a + Math.PI / 2, d, w]);
export function rukoGonjong(b, q, kotak) { // deret ruko dua lantai bergonjong di tepi sungai, muka ke Jl. Yos Sudarso (barat)
  let [x, z, r, L, D] = panjangnya(kotak); b.poligon(q); b.naik = 0;
  if (Math.sin(r) > 0) r += Math.PI; // +z lokal menghadap barat
  const y = Math.max(...q.map(([u, v]) => tinggi(u, v)), tinggi(x + Math.sin(r) * (D / 2 + 1), z + Math.cos(r) * (D / 2 + 1)));
  b.at(x, z, r, () => {
    const n = Math.round(L / 8.4), s = L / n;
    b.box(M.concrete, L, 3, D, 0, -2.9, 0); b.box(M.white, L, 3.2, D - 1.6, 0, 0.1, -0.8); b.box(M.concrete, L, 0.9, D + 0.5, 0, 3.2, 0); b.box(M.white, L, 2.7, D - 1.4, 0, 4.1, -0.7); b.box(M.grey, L, 0.4, D + 0.3, 0, 6.8, 0);
    b.poly(M.roofKarat, [[-L / 2, 2.75, D / 2 + 2.2], [L / 2, 2.75, D / 2 + 2.2], [L / 2, 3.4, D / 2 + 0.1], [-L / 2, 3.4, D / 2 + 0.1]]);
    b.poly(M.roofKarat, [[-L / 2, 7.2, D / 2 + 0.7], [L / 2, 7.2, D / 2 + 0.7], [L / 2, 8.3, 0], [-L / 2, 8.3, 0]]); b.poly(M.roofKarat, [[L / 2, 7.2, -D / 2 - 0.5], [-L / 2, 7.2, -D / 2 - 0.5], [-L / 2, 8.3, 0], [L / 2, 8.3, 0]]);
    for (let i = 0; i < n; i++) {
      const c = -L / 2 + (i + 0.5) * s, z0 = D / 2 - 1.58;
      for (const k of [-0.25, 0.25]) { b.box(M.black, s * 0.42, 2.6, 0.12, c + k * s, 0.1, z0); b.box(i % 3 ? M.wood : M.rust, s * 0.13, 2.6, 0.2, c + k * s * 1.5, 0.1, z0); b.box(M.glass, s * 0.36, 1.4, 0.12, c + k * s, 5, z0 + 0.25); }
      b.box(M.rust, 0.5, 6.7, 0.5, c - s / 2 + 0.25, 0.1, D / 2 - 0.3);
      const bentuk = (w, h, t) => { const p = [[-w, 0], [w, 0]]; for (let k = 1; k <= 7; k++) p.push([w * (1 - k / 7) ** 1.25, h * (k / 7) ** 1.7]); for (let k = 6; k > 0; k--) p.push([-w * (1 - k / 7) ** 1.25, h * (k / 7) ** 1.7]); return p.map(([u, v]) => [u, v + t]); };
      b.shape(M.gonjongTua, bentuk(s * 0.47, 5.4, 7), D * 0.75, c, 0, -D * 0.36); b.shape(M.wood, bentuk(s * 0.37, 3.7, 7.05), 0.12, c, 0, D * 0.39);
      b.box(M.woodDark, 0.9, 0.6, 0.1, c, 7.7, D * 0.39 + 0.1); b.box(M.cream, s * 0.66, 0.14, 0.1, c, 7.1, D * 0.39 + 0.1); b.cyl(M.nickel, 0.02, 0.09, 1.2, c, 12.2, 0, 5);
      for (const k of [-0.3, 0, 0.3]) b.box(M.black, s * 0.16, 1.5, 0.1, c + k * s, 0.8, -D / 2 - 0.02);
    }
  }, y);
}
export function tribun(b, q, kotak) { // tribun lapangan: atap merah, undakan menghadap timur
  let [x, z, r, L, D] = panjangnya(kotak); if (Math.sin(r) < 0) r += Math.PI; b.poligon(q); b.naik = 0;
  b.at(x, z, r, () => {
    b.box(M.white, L, 5.6, 0.3, 0, -1, -D / 2 + 0.2); for (const s of [-1, 1]) b.box(M.white, 0.3, 4, D, s * (L / 2 - 0.2), -1, 0);
    for (let i = 0; i < 6; i++) b.box(i % 2 ? M.concrete : M.grey, L - 0.6, 0.5 + i * 0.45 + 1, D / 7, 0, -1, D / 2 - 1.2 - i * (D / 7));
    for (let k = -L / 2 + 0.4; k < L / 2; k += 5) b.box(M.white, 0.25, 5.4, 0.25, k, 0, D / 2 - 0.4);
    b.poly(M.roofMerah, [[-L / 2 - 0.8, 6.1, D / 2 + 1.5], [L / 2 + 0.8, 6.1, D / 2 + 1.5], [L / 2 + 0.8, 5, -D / 2 - 0.8], [-L / 2 - 0.8, 5, -D / 2 - 0.8]]);
  }, tinggi(x + 8, z));
}

export function kotaTua(b, jalan) {
  const J = jalan.map(([w, q, gaya, id], no) => ({ w, p: pasang(q), gaya, id, no })), id = (...n) => J.filter((j) => n.includes(j.id));
  const bebas = (r, lebih = 0.2) => (x, z) => !b.kena(x, z, r) && !diJalan(x, z, lebih) && jarakSungai(x, z) > 5.2 + r;
  const strip = (mat, ax, az, cx, cz, w, y) => { const l = Math.hypot(cx - ax, cz - az) || 1, nx = -(cz - az) / l * w / 2, nz = (cx - ax) / l * w / 2; kulit(b, mat, [[ax + nx, az + nz], [cx + nx, cz + nz], [cx - nx, cz - nz], [ax - nx, az - nz]], y); };

  // ---------- kanstin, garis tepi, dan gang berubin warna ----------
  for (const { w, p, gaya, no, id: n } of J) {
    if (gaya === 1 || w < 3) continue;
    const gang = w === 3 && p.some(([x, z]) => x > 30 && x < 220 && z < -55);
    for (let i = 1; i < p.length; i++) {
      const [ax, az] = p[i - 1], [cx, cz] = p[i], l = Math.hypot(cx - ax, cz - az); if (l < 0.5) continue;
      const ux = (cx - ax) / l, uz = (cz - az) / l, Q = (s, o) => [ax + ux * s - uz * o, az + uz * s + ux * o];
      if (gang) { for (let s = 0, k = i * 3; s < l; s += 0.95, k++) for (const t of [-1, 1]) { const u = Q(s, t * 1.12), v = Q(Math.min(l, s + 0.88), t * 1.12); strip([M.ubinMerah, M.ubinBiru, M.ubinKuning, M.ubinHijau][(k + (t > 0 ? 2 : 0) + (k >> 2)) % 4], ...u, ...v, 0.62, 0.17); }
        for (let s = 0; s < l; s += 2.6) strip(M.trotoar, ...Q(s, 0), ...Q(Math.min(l, s + 2.6), 0), 1.5, 0.16); continue; }
      if (w < 5) continue;
      if (w >= 5.5 && gaya !== 3) for (let s = 0; s < l; s += 2.6) for (const t of [-1, 1]) { const e = Math.min(l, s + 2.6), m = Q((s + e) / 2, t * (w / 2 - 0.3)); if (!diAspal(...m, no, -0.1) && jarakSungai(...m) > 5) strip(M.marka, ...Q(s, t * (w / 2 - 0.3)), ...Q(e, t * (w / 2 - 0.3)), 0.12, 0.17); }
      if (w >= 7 && gaya === 2) for (let s = 1; s < l - 3; s += 6) if (!diAspal(...Q(s, 0), no, 0.5)) strip(M.marka, ...Q(s, 0), ...Q(s + 2.4, 0), 0.12, 0.17);
      if (gaya !== 2 && gaya !== 4) continue;
      const warna = gaya === 4 ? [M.kuning, M.railCar, M.concrete, M.rose, M.hijauPudar, M.concrete] : [M.black, M.brickWhite], g = 1.1; // kanstin
      for (let s = 0, k = 0; s < l; s += g, k++) for (const t of [-1, 1]) {
        const e = Math.min(l, s + g), o0 = t * (w / 2 + 0.02), o1 = t * (w / 2 + 0.24), m = Q((s + e) / 2, t * (w / 2 + 0.3)); if (diAspal(...m, no, 0.5) || jarakSungai(...m) < 5.2) continue;
        const a = Q(s, o0), c = Q(e, o0), a1 = Q(s, o1), c1 = Q(e, o1), Y = (q, h) => [q[0], tinggi(...q) + h, q[1]], mat = warna[k % warna.length], uv = [[0, 0], [1, 0], [1, 0.3], [0, 0.3]];
        b.segi(mat, t > 0 ? [Y(c, 0.05), Y(a, 0.05), Y(a, 0.27), Y(c, 0.27)] : [Y(a, 0.05), Y(c, 0.05), Y(c, 0.27), Y(a, 0.27)], [uz * t, 0, -ux * t], uv);
        b.segi(mat, t > 0 ? [Y(a, 0.27), Y(a1, 0.27), Y(c1, 0.27), Y(c, 0.27)] : [Y(c, 0.27), Y(c1, 0.27), Y(a1, 0.27), Y(a, 0.27)], [0, 1, 0], uv);
      }
    }
  }

  // ---------- jalan lereng: tembok penahan di sisi atas, kanstin beton di sisi bawah ----------
  for (const { w, p, gaya, id: n } of J) if (w >= 5 && (gaya === 3 || n === 625690246)) for (const t of [-1, 1]) {
    sepanjang(b, p, t * (w / 2 + 1.55), 2.6, (x, z, i, l) => {
      const y = tinggi(x, z), r = Math.atan2(b.m.elements[8], b.m.elements[10]), atas = tinggi(x + Math.sin(r) * t * 5, z + Math.cos(r) * t * 5) - y;
      if (atas > 1.1) { const h = Math.min(3.2, atas); if (n === 625690241 && z < 60 && z > -110) { // pola bersambung dari ruas ke ruas
          const g = new THREE.BoxGeometry(l, h + 0.6, 0.45), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, (uv.getX(k) + i) * l * 0.963, uv.getY(k) * (h + 0.6)); b.add(M.mural, g, 0, h / 2 - 0.3, 0);
        } else b.box(M.tembokTua, l, h + 0.6, 0.45, 0, -0.6, 0); b.box(M.grey, l, 0.14, 0.6, 0, h, 0); b.solid(l, 0.5); }
      else if (atas < -1.1) { b.box(i % 2 ? M.brickWhite : M.grey, l * 0.62, 0.55, 0.32, 0, -0.05, 0); b.solid(l * 0.62, 0.35); }
    }, (x, z) => !b.kena(x, z, 1.1) && !diJalan(x, z, 0.1) && jarakSungai(x, z) > 6 && !diRuas(x, z));
  }

  // ---------- tiang listrik dan kabel di sepanjang jalan utama ----------
  for (const j of J) if (j.w >= 5.5 && j.gaya !== 1) {
    const T = [], sisi = [625690221, 625690222, 625690250].includes(j.id) ? -1 : 1;
    sepanjang(b, j.p, sisi * (j.w / 2 + 0.75), 31, (x, z, i) => {
      b.cyl(i % 3 ? M.rust : M.grey, 0.12, 0.17, 9.3, 0, -0.3, 0, 7); for (const y of [8.7, 7.9]) b.box(M.woodDark, 0.12, 0.12, 1.7, 0, y, 0); b.round(0.2);
      if (i % 2) { b.box(M.nickel, 0.08, 0.08, 1.8, 0, 7, -sisi * 0.9); b.box(M.grey, 0.28, 0.13, 0.6, 0, 6.9, -sisi * 1.9); }
      T.push([x, tinggi(x, z), z, b.m.elements[8], b.m.elements[10]]);
    }, (x, z) => !b.kena(x, z, 0.35) && !diAspal(x, z, j.no, 0.3) && !diKotaTua(x, z) && jarakSungai(x, z) > 5.5 && !diRuas(x, z));
    for (let i = 1; i < T.length; i++) { const p = T[i - 1], q = T[i]; if (Math.hypot(q[0] - p[0], q[2] - p[2]) > 64) continue;
      for (const [o, h] of [[-0.7, 8.8], [0, 8.8], [0.7, 8.8], [-0.4, 8], [0.4, 7.2]]) { const f = (t) => [p[0] + (q[0] - p[0]) * t + p[3] * o, p[1] + (q[1] - p[1]) * t + h - 2.6 * t * (1 - t), p[2] + (q[2] - p[2]) * t + p[4] * o]; for (let k = 0; k < 4; k++) batang(b, M.kabel, 0.035, f(k / 4), f((k + 1) / 4)); } }
  }

  // Pekarangan di kota padat: semen dan tanah, bukan rumput
  for (const [jenis, , kotak] of P.bangunan) if (kotak && [1, 13, 14, 15].includes(jenis)) {
    const [x, z, w, d, a] = kotak, c = Math.cos(a), s = Math.sin(a), e = jenis < 14 ? 2 : 3;
    hampar(b, jenis < 14 ? M.trotoar : M.semen, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const u = i * (w / 2 + e), v = j * (d / 2 + e); return [x + u * c - v * s, z + u * s + v * c]; }), 0.04);
  }
  hampar(b, M.trotoar, [[157, -240], [161, -258], [180, -264], [183, -236], [168, -230]], 0.05); // halaman Info Box
  hampar(b, M.semen, [[316, -303], [336, -321], [352, -305], [334, -286]], 0.05); // halaman parkir Goedang Ransoem
  hampar(b, M.road, [[62, 291], [72, 291], [76, 301], [70, 304], [63, 300]], 0.125); // simpang Jl. A. Yani, Yos Sudarso, Proklamasi

  // ---------- pagar ----------
  const pagarHitam = (pts, o, syarat) => sepanjang(b, pts, o, 2.6, (x, z, i, l) => { // tembok rendah putih, jeruji dan pilar hitam
    b.box(M.white, l, 0.75, 0.25, 0, -0.2, 0); b.box(M.black, l, 0.1, 0.34, 0, 0.52, 0); b.box(M.black, l, 0.05, 0.05, 0, 1.15, 0); for (let k = -1.1; k < 1.2; k += 0.31) b.box(M.black, 0.045, 0.75, 0.045, k, 0.6, 0);
    if (i % 2) { b.box(M.black, 0.5, 1.5, 0.45, -1.3, -0.2, 0); b.box(M.brickWhite, 0.62, 0.12, 0.57, -1.3, 1.3, 0); } b.solid(l, 0.35);
  }, (x, z) => bebas(0.4, 0.15)(x, z) && syarat(x, z));
  const balustrade = (pts, o, syarat) => sepanjang(b, pts, o, 2.4, (x, z, i, l) => { // pagar sungai putih berlubang lengkung, lis hitam
    b.box(M.brickWhite, l, 1, 0.24, 0, -0.1, 0); b.box(M.black, l, 0.14, 0.4, 0, 0.9, 0); b.box(M.black, l, 0.12, 0.3, 0, -0.05, 0); for (const k of [-0.72, -0.24, 0.24, 0.72]) b.box(M.black, 0.2, 0.55, 0.28, k, 0.2, 0);
    if (i % 5 === 0) { b.box(M.black, 1, 1.15, 0.42, 0, -0.1, 0); b.box(M.brickWhite, 1.1, 0.1, 0.5, 0, 1.05, 0); } b.solid(l, 0.35);
  }, (x, z) => !b.kena(x, z, 0.3) && !diJalan(x, z, 0) && syarat(x, z));
  const manan = id(625690221)[0].p, prok = id(625690224)[0].p, yos = id(625690213)[0].p, hakim = id(625690222)[0].p, turun = id(818440894)[0].p, timurDuri = id(625690250)[0].p;
  pagarHitam(manan, 5.9, (x, z) => z < -145 && z > -310); pagarHitam(manan, -5.9, (x, z) => z < -262);
  pagarHitam(timurDuri, 4.4, (x, z) => x > 325 && x < 405); pagarHitam(id(625690226)[0].p, -4.4, (x, z) => z < -160); pagarHitam(yos, -4.4, (x, z) => x < -2);
  balustrade(prok, 4.4, (x, z) => z > 312); balustrade(yos, -4.6, (x, z) => z > 188 && z < 285);
  // Semak jingga di balik pagar hotel dan rumah dinas
  sepanjang(b, id(625690226)[0].p, -6, 2.3, (x, z, i) => { b.add(i % 4 ? M.semakJingga : M.leafDark, new THREE.IcosahedronGeometry(0.75 + (i % 3) * 0.15, 1), 0, 0.7, 0); b.round(0.6); }, (x, z) => bebas(0.8)(x, z) && z < -165);

  // ---------- Jl. Proklamasi: tembok batu hitam, lereng rumput, deret palem raja ----------
  sepanjang(b, prok, -4.6, 2.6, (x, z, i, l) => { const s = z < 385; b.box(s ? M.batuHitam : M.brickWhite, l, s ? 2 : 1, 0.5, 0, -0.3, 0); b.box(s ? M.jingga : i % 2 ? M.black : M.rose, l, 0.22, 0.6, 0, s ? 1.7 : 0.7, 0); b.solid(l, 0.55); }, (x, z) => z > 318 && !diJalan(x, z, 0.05) && !b.kena(x, z, 0.4));
  sepanjang(b, prok, -7.5, 7.5, () => palm(b, 0, 0, 1.15), (x, z) => z > 320 && z < 384 && bebas(0.5, 1)(x, z));
  sepanjang(b, prok, -8, 8, (x, z, i) => tree(b, 0, 0, 0.6 + (i % 3) * 0.1, true), (x, z) => z > 386 && bebas(1, 1)(x, z));

  // ---------- Lapangan bola dan tepinya ----------
  hampar(b, M.lapangan, LAPANGAN, 0.16); hampar(b, M.tanahPadat, [[65.2, 6], [72, 6], [73, 44], [67.2, 44]], 0.18); hampar(b, M.tanahPadat, [[65, -57], [72, -57.4], [71, -34], [65, -34]], 0.18);
  for (const [z, r] of [[-52, 0], [39, Math.PI]]) b.at(102, z, r, () => { for (const s of [-3.6, 3.6]) { b.box(M.brickWhite, 0.12, 2.44, 0.12, s, 0, 0); b.round(0.12, s, 0); } b.box(M.brickWhite, 7.3, 0.12, 0.12, 0, 2.4, 0); for (const s of [-3.6, 3.6]) batang(b, M.brickWhite, 0.06, [s, 2.4, 0], [s, 0, -1.6]); }, tinggi(102, z));
  sepanjang(b, [[134, -58], [136, 42]], 0, 2.8, (x, z, i, l) => { b.box(M.brickWhite, 0.08, 1.6, 0.08, 0, 0, 0); for (const y of [0.7, 1.5]) b.box(M.brickWhite, l, 0.05, 0.05, 0, y, 0); b.solid(l, 0.12); }, (x, z) => bebas(0.3)(x, z) && Math.abs(z) > 3);
  sepanjang(b, [[132, -54], [133.5, 40]], 0, 11, () => palm(b, 0, 0, 0.8), bebas(0.5));

  // ---------- Pelataran layang di utara pasar, tenda dan gerobak di tepi sungai ----------
  { const [[ax, az], [cx, cz], [ex, ez]] = DEKPASAR, l = Math.hypot(cx - ax, cz - az), rot = Math.atan2(-(cz - az), cx - ax), y = tinggi((ax + cx) / 2, (az + cz) / 2);
    b.at((ax + cx) / 2, (az + cz) / 2, rot, () => {
      b.box(M.concrete, l, 0.35, 8.4, 0, 3.7, 0); for (const t of [-1, 1]) { b.box(M.brickWhite, l, 1.25, 0.25, 0, 3.55, t * 4.2); for (let x = -l / 2 + 2; x < l / 2; x += 5.2) { b.box(M.brickWhite, 0.65, 4.4, 0.65, x, -0.7, t * 3.1); b.solid(0.65, 0.65, x, t * 3.1); } for (let x = -l / 2 + 1; x < l / 2; x += 1.7) b.add(M.leafDark, new THREE.IcosahedronGeometry(0.4, 0).scale(1.3, 0.8 + (x * 7 % 1) * 0.7, 0.5), x, 4.6, t * 4.35); }
      for (let x = -l / 2 + 4; x < l / 2 - 2; x += 5.2) { b.box(M.black, 1.6, 0.09, 0.45, x, 0.45, 3); b.box(M.black, 1.6, 0.4, 0.07, x, 0.6, 2.8); b.solid(1.6, 0.5, x, 3); }
    }, y);
    const m = Math.hypot(ex - cx, ez - cz), r2 = Math.atan2(-(ez - cz), ex - cx);
    b.at((cx + ex) / 2, (cz + ez) / 2, r2, () => { for (let i = 0; i < 20; i++) b.box(M.concrete, m / 20 + 0.02, 0.5 + (3.55 * (20 - i)) / 20, 3.4, -m / 2 + ((i + 0.5) * m) / 20, -0.5, 0); for (const t of [-1, 1]) b.shape(M.brickWhite, [[-m / 2, -0.4], [m / 2, -0.4], [m / 2, 0.9], [-m / 2, 4.8]], 0.25, 0, 0, t * 1.8 - 0.12); b.solid(m, 3.9); }, y);
  }
  sepanjang(b, yos, -6, 3.4, (x, z, i) => { // tenda putih kerucut dan gerobak bertenda biru berselang
    if (i % 5 < 2) { for (const s of [-1.3, 1.3]) for (const t of [-1, 1]) b.cyl(M.nickel, 0.03, 0.03, 2.1, s, 0, t, 5); b.add(M.brickWhite, new THREE.ConeGeometry(2, 1.2, 4, 1).rotateY(Math.PI / 4), 0, 2.7, 0); return; }
    b.box(M.nickel, 2.1, 0.75, 0.9, 0, 0.45, 0); b.box(M.glass, 2, 0.6, 0.8, 0, 1.2, 0); b.box(i % 3 ? M.terpal : M.terpalTua, 3, 0.06, 2.2, 0, 2.15, 0, 0, 0.12); for (const s of [-1.3, 1.3]) for (const t of [-0.9, 0.9]) b.cyl(M.nickel, 0.025, 0.025, 2.1, s, 0, t, 5); for (const s of [-0.7, 0.7]) b.cyl(M.black, 0.25, 0.25, 0.08, s, 0.1, 0.5, 10, Math.PI / 2); b.solid(2.3, 1.1);
  }, (x, z) => z > 192 && z < 282 && jarakSungai(x, z) > 5.3 && !b.kena(x, z, 0.9));

  // ---------- Jl. A. Yani: pot, pohon, dan kendaraan di paving parkir ----------
  const yani = id(625690214)[0].p;
  for (const t of [-1, 1]) {
    sepanjang(b, yani, t * 4.1, 17, (x, z, i) => { b.cyl(M.black, 0.75, 0.65, 0.6, 0, 0, 0, 14); b.add(i % 2 ? M.leaf : M.leafDark, new THREE.IcosahedronGeometry(i % 3 ? 0.8 : 1.3, 1), 0, i % 3 ? 1.1 : 1.6, 0); b.round(0.75); }, (x, z) => bebas(0.8, -9)(x, z) && !diAspal(x, z, -1, 0.8));
    sepanjang(b, yani, t * 5.3, 11.5, (x, z, i) => mobil(b, [M.brickWhite, M.black, M.nickel, M.red, M.railCar][(i + (t > 0)) % 5], i % 2 ? 1.2 : 1.9), (x, z) => bebas(2.1, -9)(x, z) && !diAspal(x, z, -1, 1.4) && z > -5 && z < 245);
  }
  sepanjang(b, manan, -6.5, 14, (x, z, i) => tree(b, 0, 0, 1 + (i % 3) * 0.15, true), (x, z) => bebas(1, 1)(x, z) && z > -300 && z < -245);

  // ---------- Halaman silo: kanstin merah kuning hitam, debu batu bara, pohon, kios ----------
  hampar(b, M.debu, [[-215, -222], [-196, -226], [-190, -196], [-198, -178], [-216, -176]], 0.05);
  const SILO = id(625690248)[0].p; sepanjang(b, SILO, 2.5, 2.2, (x, z, i, l) => { b.box([M.rose, M.kuning, M.black, M.kuning][(i >> 1) % 4], l, 0.4, 0.25, 0, -0.05, 0); }, (x, z) => !diJalan(x, z, 0) && !b.kena(x, z, 0.2));
  sepanjang(b, SILO, 5, 8.5, (x, z, i) => tree(b, 0, 0, 1.15 + (i % 2) * 0.3, true), bebas(1, 1));
  for (const [x, z] of [[-192, -186], [-197, -216], [-212, -222], [-190, -205]]) if (bebas(1, 0.8)(x, z)) b.at(0, 0, 0, () => tree(b, x, z, 1.1, true), tinggi(x, z));
  sepanjang(b, SILO, -4.6, 5.5, (x, z, i) => { if (i > 4) return; b.box(i % 2 ? M.rose : M.wood, 3.4, 2.1, 1.8, 0, 0, 0); b.box(M.black, 2.6, 0.8, 0.1, 0, 1, 0.92); b.box(M.roofKarat, 4.4, 0.08, 3, 0, 2.3, 0.3, 0, 0.1); b.solid(3.4, 1.9); }, bebas(1.8, 0.4));

  // ---------- Pos jaga dan palang kantor tambang ----------
  { const x = -57, z = -251.5; if (bebas(2.4, 0.2)(x, z)) b.at(x, z, -2.7, () => { b.box(M.white, 4.4, 2.7, 3.2, 0, 0, 0); b.hip(M.roofAbu, 4.4, 3.2, 1, 2.7, 0.9); b.box(M.glass, 2.6, 1, 0.1, 0.3, 1.2, 1.62); b.box(M.stone, 4.5, 0.8, 0.12, 0, 0, 1.64); b.solid(4.4, 3.2); }, tinggi(x, z)); }
  { const x = -63, z = -239.6; b.at(x, z, 0.5, () => { b.box(M.black, 0.25, 1.1, 0.25, 0, 0, 0); b.round(0.2); for (let k = 0; k < 6; k++) b.box(k % 2 ? M.black : M.brickWhite, 0.9, 0.1, 0.1, Math.cos(1.1) * (0.45 + k * 0.9), 1 + Math.sin(1.1) * (0.45 + k * 0.9), 0, 0, 0, 1.1); }, tinggi(x, z)); }
  // Menara pengeras suara musala di Jl. Manan Jati
  { const x = -113, z = -297; if (bebas(1, 0.1)(x, z)) b.at(x, z, 0, () => { for (const s of [-0.5, 0.5]) for (const t of [-0.5, 0.5]) b.box(M.white, 0.1, 9, 0.1, s, 0, t); for (let y = 0; y < 9; y += 1.1) { batang(b, M.white, 0.06, [-0.5, y, 0.5], [0.5, y + 1, 0.5]); batang(b, M.white, 0.06, [-0.5, y, -0.5], [0.5, y + 1, -0.5]); } b.hip(M.roofMerah, 1.4, 1.4, 1.2, 9, 0.5); b.solid(1.2, 1.2); }, tinggi(x, z)); }

  // Bundaran Jl. Jenderal Sudirman: taman bundar berundak
  { const x = 118, z = 389; if (!diJalan(x, z, 5) && !b.kena(x, z, 5)) b.at(x, z, 0, () => { b.cyl(M.tembokTua, 5, 5.1, 0.9, 0, -0.5, 0, 28); b.cyl(M.concrete, 3.4, 3.5, 0.4, 0, 0.4, 0, 24); b.cyl(M.grey, 1.5, 1.7, 1.5, 0, 0.8, 0, 16); b.round(5.1, 0, 0); }, tinggi(x, z)); }
}
function mobil(b, mat, putar) {
  b.at(0, 0, putar, () => {
    b.box(mat, 3.9, 0.62, 1.65, 0, 0.42, 0); b.box(M.glass, 2.5, 0.55, 1.5, -0.25, 1.04, 0); b.box(mat, 2.3, 0.08, 1.45, -0.25, 1.57, 0);
    for (const x of [-1.2, 1.2]) for (const t of [-0.75, 0.75]) b.cyl(M.black, 0.32, 0.32, 0.2, x, 0.27, t, 12, Math.PI / 2);
    b.solid(4, 1.8);
  });
}

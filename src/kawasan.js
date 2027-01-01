// Empat kawasan yang dicocokkan dengan Google Street View (Februari 2025; Gedung Pusat Kebudayaan memakai foto Agustus 2019,
// saat atapnya masih ada). Ukuran tapak dari OpenStreetMap, tinggi dan rincian ditaksir dari foto.
import * as THREE from 'three';
import { M, sign } from './materials.js';
import { TEMPAT, dari } from './tempat.js';
import { tinggi, tree, palm, diJalan } from './kota.js';

export const PELATARAN = {
  masjid: [[26, 484], [38, 508.5], [26, 522], [12.5, 522.5], [0, 511], [5, 497]],
  segitiga: [[-58.5, -234], [-57, -214], [-36, -198], [-20, -207], [-8, -225], [-44, -240]],
};
const PANGGUNG = { x: -37, z: -225.5, r: 7 };
const S = TEMPAT.stasiun;
const ark = (w, h) => { const s = new THREE.Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.lineTo(-r, 0); return s; };
export const dinding = (w, h, lubang) => { // dinding dengan lubang lengkung nyata
  const s = new THREE.Shape([[-w / 2, 0], [-w / 2, h], [w / 2, h], [w / 2, 0]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (const [x, lw, lh] of lubang) s.holes.push(new THREE.Path(ark(lw, lh).getPoints(10).map((p) => new THREE.Vector2(p.x + x, p.y + 0.02))));
  return s;
};

// ---------- bangunan, di ruang lokal masing-masing (meter, muka = +z) ----------
export function masjid(b, put, archWin) {
  const putih = M.brickWhite;
  b.box(putih, 26, 5.6, 23, 0, 0, -0.5); b.box(M.plinth, 26.1, 0.4, 23.1, 0, 0, -0.5); b.solid(26, 23, 0, -0.5, true);
  b.shape(putih, dinding(16, 5.4, [-6, -3, 0, 3, 6].map((x) => [x, 2.3, 3.9])), 0.35, 0, 0, 13.8);
  b.box(putih, 16, 0.4, 3.6, 0, 5.2, 12.6); b.box(M.grey, 16, 0.22, 3.4, 0, 0, 12.5);
  for (let i = 0; i < 6; i++) b.solid(0.7, 0.5, -7.5 + i * 3, 14);
  for (const x of [-6, -3, 3, 6]) { for (let k = -0.9; k < 1; k += 0.3) b.box(putih, 0.12, 0.8, 0.12, x + k, 0.2, 13.95); b.box(putih, 2.3, 0.1, 0.25, x, 1, 13.95); b.solid(2.3, 0.3, x, 14); }
  for (const x of [-6, -3, 0, 3, 6]) archWin(ark, x, 0.2, 1.5, 2.7, 11.02, M.woodDark);
  for (const [w, x, z, r] of [[16, 0, 14, 0], [15, 0, -12, 0], [14, 13, 0, Math.PI / 2], [14, -13, 0, Math.PI / 2]]) b.at(x, z, r, () => { // pagar atap
    b.box(putih, w, 0.14, 0.3, 0, 6.5, 0); for (let k = -w / 2 + 0.2; k < w / 2; k += 0.5) b.box(putih, 0.16, 0.9, 0.16, k, 5.6, 0);
  });
  for (const s of [-1, 1]) b.at(0, 0, (s * Math.PI) / 2, () => { for (const x of [-5, -1.7, 1.7, 5]) archWin(ark, x, 0.9, 1.4, 2.6, 13.02, M.woodDark); });
  const kubah = (x, z, r, y0, y1) => b.at(x, z, Math.PI / 8, () => { // menara sudut segi delapan
    b.cyl(putih, r, r, y1 - y0, 0, y0, 0, 8); b.cyl(putih, r + 0.35, r + 0.35, 0.3, 0, y1 - 0.1, 0, 8);
    for (let i = 0; i < 8; i++) b.at(0, 0, ((i + 0.5) * Math.PI) / 4, () => {
      const m = r * Math.cos(Math.PI / 8);
      b.box(M.glass, r * 0.36, 0.75, 0.12, 0, y1 - 2, m); b.box(putih, 0.08, 0.75, 0.16, 0, y1 - 2, m);
      if (!y0) b.box(M.woodDark, 1.1, 1.8, 0.12, 0, 1.2, m);
    });
    const g = new THREE.SphereGeometry(r * 0.97, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5);
    b.add(M.kubahPutih, g.scale(1, 1.1, 1), 0, y1 + 0.2, 0);
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; for (let k = 0; k < 6; k++) { const t = ((k + 0.5) * Math.PI) / 12, R = r * 0.985; b.add(M.grey, new THREE.BoxGeometry(0.06, R * 0.29, 0.05), Math.sin(a) * Math.cos(t) * R, y1 + 0.2 + Math.sin(t) * R * 1.1, Math.cos(a) * Math.cos(t) * R, a, -t); } }
    b.cyl(M.brass, 0.25, 0.6, 0.5, 0, y1 + r * 1.08, 0, 10); b.cyl(M.nickel, 0.03, 0.1, 2, 0, y1 + r * 1.08 + 0.4, 0, 6);
    if (!y0) b.round(r * 0.96, 0, 0, true);
  });
  kubah(0, -0.5, 7.2, 5.6, 11.4);
  for (const s of [-1, 1]) for (const t of [-1, 1]) kubah(s * 12, t * 11.4, 4.8, 0, 8.4);
  put(sign('MASJID AGUNG', { w: 9, h: 1, bg: '#fbfaf5', fg: '#1d7a43' }), 0, 7.2, 14.05);
  put(sign('Nurul Islam', { w: 5, h: 0.6, bg: '#fbfaf5', fg: '#2b2927' }), 0, 6.1, 14.2);
}

export function stasiun(b, put, win) {
  // Kantor dan peron di bawah satu atap seng panjang; satu jalur rel ikut ternaungi.
  b.box(M.white, 36, 4.2, 6.2, -6.5, 0, 2); b.box(M.plinth, 36.1, 1.1, 6.3, -6.5, 0, 2); b.solid(36, 6.2, -6.5, 2, true);
  b.at(-6.5, -2.35, 0, () => {
    b.at(0, 0, Math.PI / 2, () => b.gable(M.roofZinc, 15.6, 38, 2.9, 4.3, 0.4));
    for (const x of [-19, -12.7, -6.3, 0, 6.3, 12.7, 19]) { // kuda-kuda dan tiang
      b.box(M.woodDark, 0.18, 0.22, 15, x, 4.1, 0);
      for (const t of [-1, 1]) { b.box(M.woodDark, 0.16, 0.2, 7.9, x, 5.5, t * 3.75, 0, t * 0.36); b.box(M.woodDark, 0.12, 1.5, 0.12, x, 4.2, t * 3.8); b.box(M.iron, 0.2, 4.3, 0.2, x, 0, -7.2); b.box(M.iron, 0.2, 4.3, 0.2, x, 0, -1.4); b.box(M.woodDark, 0.12, 0.12, 1.6, x, 3.5, -7.2 + t * 0.6, 0, -t * 0.8); }
      b.round(0.2, x, -7.2); b.round(0.2, x, -1.4);
    }
  });
  b.box(M.concrete, 36, 0.12, 2.6, -6.5, 0, -2.4); b.box(M.white, 36, 0.14, 0.25, -6.5, 0, -3.7); // peron
  b.at(0, 0, Math.PI, () => { // muka ke rel dan jalan
    for (const x of [-7, -3, 1, 5, 13, 17, 21]) win(x, 1.3, 1.5, 1.7, 1.12, M.grey, x === 5 ? null : M.woodDark);
    for (const x of [-1, 9]) b.box(M.woodDark, 1.5, 2.6, 0.14, x, 0, 1.12);
  });
  for (const x of [-20, -13, -6, 1, 8]) win(x, 1.3, 1.4, 1.7, 5.12, M.grey);
  put(sign('SAWAHLUNTO  +262 m', { w: 3.4, h: 0.6, bg: '#22374a', fg: '#fff', draw: (g, w, h) => { g.font = '700 110px "Zilla Slab", serif'; g.fillText('SAWAHLUNTO', w / 2, h / 2); } }), 2, 3.5, -9.72, Math.PI);
  // Kantor putih di ujung selatan
  b.box(M.white, 8.4, 3.8, 12, 16.7, 0, 3.2); b.box(M.plinth, 8.5, 0.9, 12.1, 16.7, 0, 3.2); b.solid(8.4, 12, 16.7, 3.2, true);
  b.at(16.7, 3.2, 0, () => b.hip(M.roofZinc, 8.4, 12, 2.4, 3.8, 0.7));
  b.at(16.7, 3.2, Math.PI / 2, () => { for (const x of [-4, -1.3, 1.3, 4]) win(x, 1.2, 1.4, 1.6, 4.22, M.grey); });
  b.at(16.7, 3.2, Math.PI, () => { win(-2.4, 1.2, 1.4, 1.6, 6.02, M.grey); win(2.4, 1.2, 1.4, 1.6, 6.02, M.grey); b.box(M.blue, 1.3, 2.5, 0.14, 0, 0, 6.03); });
}

export function gluckauf(b, put, win, archWin) {
  const putih = M.white;
  const kotak = (x0, x1, z0, z1, h) => { const w = x1 - x0, d = z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2; b.box(putih, w, h, d, x, 0, z); b.box(M.plinth, w + 0.1, 0.6, d + 0.1, x, 0, z); b.solid(w, d, x, z, true); };
  const datar = (x0, x1, z0, z1, y) => { b.box(M.grey, x1 - x0 + 1.6, 0.3, z1 - z0 + 1.6, (x0 + x1) / 2, y, (z0 + z1) / 2); };
  kotak(-4.2, 8.6, -17.6, 13, 7.2); // aula, beratap genteng di balik gevel
  b.at(2.2, -2.3, 0, () => b.gable(M.roofBrown, 12.8, 29.8, 4.6, 7.1, 0.3));
  kotak(8.6, 15, -10, 8.1, 4); datar(8.6, 15, -10, 8.1, 4);
  kotak(-15, -4.2, -17.6, 2.8, 4); datar(-15, -4.2, -17.6, 2.8, 4);
  // Gevel depan: bahu datar, sisi miring bertingkat, kepala membulat
  const x0 = 2.2, tepi = [[-6.7, 6.8], [-6.7, 8.5], [-5.9, 8.5], [-5.9, 9], [-1.6, 12.3], [-1.1, 12.3], [-1.1, 12.9], [-0.6, 13.3], [0.6, 13.3], [1.1, 12.9], [1.1, 12.3], [1.6, 12.3], [5.9, 9], [5.9, 8.5], [6.7, 8.5], [6.7, 6.8]];
  b.shape(putih, tepi, 0.6, x0, 0, 12.7); b.shape(putih, tepi, 0.4, x0, 0, -17.8);
  for (const s of [-1, 1]) b.box(M.grey, 5.5, 0.18, 0.75, x0 + s * 3.75, 10.62, 13, 0, 0, s * -0.655);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) b.box(M.grey, i % 2 ? 0.9 : 0.6, 0.34, 0.12, x0 + s * (i % 2 ? 6.2 : 6.35), 5.3 + i * 0.62, 13.3); // batu sudut
  b.at(x0, 0, 0, () => { archWin(ark, 0, 8.9, 2, 2.3, 13.34, M.black); for (const s of [-1, 1]) { archWin(ark, s * 3.3, 6.4, 1.6, 1.8, 13.34, M.black); b.box(M.grey, 2.2, 0.16, 0.3, s * 3.3, 6.2, 13.4); } });
  // Serambi depan beratap datar
  b.box(putih, 20.4, 0.9, 5, x0 - 1.4, 4, 15.4); b.box(M.grey, 21, 0.2, 5.6, x0 - 1.4, 4.9, 15.4); b.box(M.maroon, 12, 0.18, 0.1, x0, 4.1, 17.95);
  for (let i = 0; i <= 7; i++) { const x = x0 - 11.2 + i * 2.8; b.box(putih, 0.7, 4, 0.7, x, 0, 17.4); b.box(M.plinth, 0.8, 0.6, 0.8, x, 0, 17.4); b.round(0.45, x, 17.4); if (i < 7 && i !== 3 && i !== 4) { b.box(putih, 2.1, 0.8, 0.25, x + 1.4, 0, 17.4); b.solid(2.1, 0.3, x + 1.4, 17.4); } }
  for (const x of [-4.2, -1.4, 1.4, 4.2]) archWin(ark, x0 + x, 0.1, 1.7, 3, 13.06, M.black);
  put(sign('GEDUNG PUSAT KEBUDAYAAN', { w: 9, h: 0.6, fg: '#8f2a22' }), x0, 4.5, 17.93);
  // Sayap timur menghadap Jl. A. Yani: dua lengkung besar lalu serambi berkaki
  b.box(putih, 6.3, 0.5, 10.2, -7.35, 4, 7.9); datar(-10.5, -4.2, 2.8, 13, 4.5);
  b.at(-10.5, 7.9, -Math.PI / 2, () => b.shape(putih, dinding(10.2, 4.1, [[-3.3, 2.4, 3.2], [0, 2.4, 3.2], [3.3, 2.4, 3.2]]), 0.35, 0, 0, -0.3));
  for (const z of [2.9, 6.2, 9.6, 12.9]) b.solid(0.5, 0.9, -10.5, z);
  b.at(0, 0, -Math.PI / 2, () => { for (const x of [4.5, 8, 11.4]) archWin(ark, x, 0.1, 1.6, 2.8, 4.24, M.maroon); for (const x of [-15.5, -12, -8.5, -5, -1.5]) archWin(ark, x, 1.1, 1.3, 1.9, 15.02, M.maroon); for (let x = -15; x < 12; x += 4.4) win(x, 5.6, 2.2, 0.7, 4.24, M.grey); });
  b.at(0, 0, Math.PI / 2, () => { for (const x of [-6.6, -4.4, 0.4, 2.6, 7]) archWin(ark, x, 1, 1.4, 2.1, 15.02, M.maroon); for (let x = -12; x < 16; x += 4.4) win(x, 5.6, 2.2, 0.7, 8.64, M.grey); });
}

// ---------- benda di sekitarnya ----------
function gerobak(b, x, z, rot, warna, payung) {
  b.at(x, z, rot, () => {
    b.box(warna, 1.7, 0.8, 0.85, 0, 0.45, 0); b.box(M.glass, 1.6, 0.6, 0.75, 0, 1.25, 0); b.box(warna, 1.9, 0.12, 1.1, 0, 1.85, 0);
    for (const s of [-0.6, 0.6]) b.cyl(M.black, 0.28, 0.28, 0.08, s, 0.24, 0.48, 12, Math.PI / 2); b.solid(1.9, 1);
    if (!payung) return;
    b.cyl(M.nickel, 0.03, 0.03, 2.4, 1.9, 0, 0.9, 6); b.cyl(payung, 0.05, 1.35, 0.55, 1.9, 2.2, 0.9, 10);
    b.box(M.wood, 0.7, 0.06, 0.7, 1.9, 0.7, 0.9); b.solid(0.7, 0.7, 1.9, 0.9);
  }, tinggi(x, z));
}
function belang(b, pts) { // kanstin hitam putih
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], [cx, cz] = pts[i], l = Math.hypot(cx - ax, cz - az), n = Math.round(l / 1.1), rot = Math.atan2(-(cz - az), cx - ax);
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = ax + (cx - ax) * t, z = az + (cz - az) * t; if (!diJalan(x, z, -0.9)) b.at(x, z, rot, () => b.box(k % 2 ? M.black : M.brickWhite, l / n, 0.4, 0.28, 0, -0.18, 0), tinggi(x, z)); }
  }
}
function wagonBiasa(b, x, z, jenis) {
  b.at(x, z, 0, () => {
    b.box(M.iron, 7, 0.25, 1.8, 0, 0.85, 0);
    for (const k of [-2.2, 2.2]) for (const s of [-0.62, 0.62]) b.cyl(M.iron, 0.42, 0.42, 0.12, k, 0.56, s, 14, Math.PI / 2);
    if (jenis === 'tangki') { b.cyl(M.biruTua, 0.95, 0.95, 6.4, 0, -1.1, 0, 18, 0, Math.PI / 2); b.cyl(M.biruTua, 0.35, 0.35, 0.5, 0, 2.9, 0, 12); b.box(M.iron, 0.1, 0.1, 2, 0, 3, 0); }
    if (jenis === 'boks') { b.box(M.railCar, 6.4, 2.2, 2.3, 0, 1.1, 0); b.at(0, 0, Math.PI / 2, () => b.gable(M.roofZinc, 2.3, 6.4, 0.4, 3.3, 0.15)); b.box(M.biruTua, 1.4, 1.9, 2.36, 0, 1.2, 0); }
    if (jenis === 'bak') { b.box(M.black, 6.4, 1.5, 2.3, 0, 1.1, 0); for (let k = -3; k <= 3; k += 1) b.box(M.rust, 0.1, 1.5, 2.4, k, 1.1, 0); }
    if (jenis === 'corong') for (const k of [-1.65, 1.65]) { b.cyl(M.rust, 1.05, 1.05, 3.1, k, 0.45, 0, 14, 0, Math.PI / 2); b.box(M.rust, 3.1, 1, 2.1, k, 2, 0); b.box(M.black, 2.9, 0.06, 1.9, k, 2.98, 0); }
    if (jenis === 'penumpang') { b.box(M.wood, 9.6, 2.4, 2.4, 0, 1.1, 0); b.box(M.grey, 10, 0.2, 2.7, 0, 3.5, 0); for (let k = -4; k <= 4; k += 1.33) b.box(M.cream, 0.9, 0.9, 2.46, k, 2.2, 0); }
    b.solid(jenis === 'penumpang' ? 10 : 7.2, 2.6);
  }, 0.06);
}
function pagarBesi(b, ax, az, cx, cz) { // tiang putih, kisi hitam, alas beton
  const l = Math.hypot(cx - ax, cz - az), n = Math.max(1, Math.round(l / 3.2)), rot = Math.atan2(-(cz - az), cx - ax);
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = ax + (cx - ax) * t, z = az + (cz - az) * t;
    b.at(x, z, rot, () => {
      b.box(i % 2 ? M.black : M.brickWhite, 0.22, i % 2 ? 1.1 : 1.35, 0.22, 0, -0.1, 0); if (i === n) return;
      const w = l / n; b.box(M.brickWhite, w, 0.4, 0.2, w / 2, -0.15, 0); for (const y of [0.35, 0.95]) b.box(M.iron, w, 0.05, 0.05, w / 2, y, 0);
      for (let k = 0.25; k < w; k += 0.25) b.box(M.iron, 0.03, 0.95, 0.03, k, 0.25, 0); b.solid(w, 0.25, w / 2, 0);
    });
  }
}
function gonjong(b, x, z, rot) { // rumah beratap gonjong di belakang masjid
  b.at(x, z, rot, () => {
    b.box(M.white, 9.6, 6.4, 9, 0, 0, 0); b.box(M.maroon, 9.8, 0.25, 9.2, 0, 3.4, 0); b.solid(9.6, 9);
    for (const t of [-1, 1]) { b.box(M.glass, 8.6, 1.3, 0.1, 0, 4.4, t * 4.53); for (let k = -4; k <= 4; k += 1.6) b.box(M.brickWhite, 0.12, 1.3, 0.16, k, 4.4, t * 4.53); }
    const L = 6.6, n = 14, y = (u) => 8.6 + 4.2 * Math.abs(u) ** 2.6, e = (u) => 6.1 + 0.9 * Math.abs(u) ** 2.6, w = (u) => 5.6 - 1.8 * Math.abs(u) ** 2;
    for (let i = 0; i < n; i++) { const u = -1 + (2 * i) / n, v = u + 2 / n; for (const t of [-1, 1]) { const p = [[u * L, e(u), t * w(u)], [v * L, e(v), t * w(v)], [v * L, y(v), 0], [u * L, y(u), 0]]; b.poly(M.roofGonjong, t > 0 ? p : p.reverse()); } }
    for (const s of [-1, 1]) { b.cyl(M.nickel, 0.02, 0.09, 1.4, s * L, 12.6, 0, 6); b.cyl(M.roofGonjong, 0.03, 0.7, 3.4, s * 2.6, 8.4, 0, 8, 0, -s * 0.18); }
  }, tinggi(x, z));
}

export function kawasan(b, put, scene) {
  const janggal = [], cek = (nama, x, z, r = 0.5) => { if (diJalan(x, z, r - 1.2) || b.kena(x, z, r)) { janggal.push([nama, x, z]); return false; } return true; };
  const pohon = (x, z, s) => cek('pohon', x, z) && b.at(x, z, 0, () => tree(b, 0, 0, s, true), tinggi(x, z) - 0.15);
  const palem = (x, z, y = 0) => cek('palem', x, z, 0.4) && b.at(x, z, 0, () => palm(b, 0, 0), tinggi(x, z) + y);

  // ----- Masjid -----
  const bakTanam = (x, z) => { if (!cek('bak', x, z, 1.4)) return; b.at(x, z, 0.3, () => { b.box(M.stone, 2.4, 0.75, 2.4, 0, 0, 0); b.box(M.kuning, 2.5, 0.1, 2.5, 0, 0.75, 0); b.box(M.leafDark, 2.1, 0.12, 2.1, 0, 0.8, 0); b.solid(2.5, 2.5); }, tinggi(x, z)); b.at(x, z, 0, () => palm(b, 0, 0, 0.6), tinggi(x, z) + 0.8); };
  for (const [x, z] of [[17, 503], [25, 497], [30, 506], [21, 511], [10, 511], [16, 519], [26, 516]]) bakTanam(x, z);
  if (cek('menara', 35, 510, 3)) b.at(35, 510, 1.13, () => { // cerobong pembangkit yang menjadi menara
    b.cyl(M.brickWhite, 3.4, 3.8, 3.6, 0, -0.4, 0, 8); b.cyl(M.brickWhite, 3.9, 3.9, 0.35, 0, 3.2, 0, 8); b.cyl(M.brickWhite, 1.6, 2.5, 69, 0, 3.4, 0, 16);
    for (let i = 0; i < 8; i++) b.at(0, 0, ((i + 0.5) * Math.PI) / 4, () => { b.shape(M.black, ark(1.2, 2.2), 0.1, 0, 0.3, 3.38); });
    for (const y of [20, 38, 56]) { const r = 2.5 - (0.9 * (y - 3.4)) / 69; b.cyl(M.grey, r + 0.08, r + 0.08, 0.4, 0, y, 0, 16); }
    b.cyl(M.brickWhite, 2.6, 1.7, 1.4, 0, 72, 0, 16); b.cyl(M.brass, 1.7, 1.9, 2.4, 0, 73.4, 0, 12); b.cyl(M.brass, 0.1, 1.9, 2.6, 0, 75.8, 0, 12); b.cyl(M.brass, 0.03, 0.1, 1.8, 0, 78.2, 0, 6);
    b.round(3.7, 0, 0, true);
  }, tinggi(35, 510));
  { // tembok rendah berlengkung dan gapura ke pelataran
    const [ax, az, cx, cz] = [27, 484.5, 37, 504.5], l = Math.hypot(cx - ax, cz - az), rot = Math.atan2(-(cz - az), cx - ax);
    for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6, x = ax + (cx - ax) * t, z = az + (cz - az) * t, w = l / 6; if (i === 2) {
      b.at(x, z, rot, () => { for (const s of [-1, 1]) { b.box(M.brickWhite, 0.7, 3.6, 0.9, s * 1.7, 0, 0); b.solid(0.7, 0.9, s * 1.7, 0); } b.shape(M.brickWhite, dinding(4.6, 1.5, []), 0.7, 0, 3.5, -0.35); b.box(M.brickWhite, 5, 0.2, 1, 0, 5, 0); }, tinggi(x, z)); continue; }
      b.at(x, z, rot, () => { b.box(M.brickWhite, w, 0.45, 0.3, 0, -0.1, 0); for (const s of [-1, 1]) b.box(M.brickWhite, 0.35, 1.05, 0.4, s * (w / 2 - 0.2), -0.1, 0); for (let k = 0; k < 7; k++) { const a = ((k + 0.5) * Math.PI) / 7; b.box(M.brickWhite, 0.75, 0.14, 0.2, Math.cos(a) * (w / 2 - 0.5), 0.35 + Math.sin(a) * 0.65, 0, 0, 0, a - Math.PI / 2); } b.solid(w, 0.35); }, tinggi(x, z)); }
  }
  gonjong(b, -6.8, 452, Math.atan2(-0.36, 0.93));

  // ----- Stasiun: gerbong pameran, pagar, gapura biru -----
  const zB = (x) => -16.4 + (29.3 - x) * 0.0172, zP = (x) => -19.4 - (x + 45) * 0.0234;
  b.at(S.x, S.z, S.rot, () => {
    for (const [x, j] of [[16, 'tangki'], [-7, 'bak'], [-15, 'tangki'], [-23, 'boks'], [-31, 'corong']]) wagonBiasa(b, x, zB(x), j);
    wagonBiasa(b, -27, -11.4, 'penumpang');
    pagarBesi(b, -45, zP(-45), 6.5, zP(6.5)); pagarBesi(b, 9.2, zP(9.2), 24, zP(24)); pagarBesi(b, 24, zP(24), 24, -10.6);
    b.at(24, -7.6, Math.PI / 2, () => { // gapura rangka biru
      for (const s of [-1, 1]) for (const o of [0, 0.7]) b.box(M.biruMuda, 0.12, 4, 0.12, s * (2.3 + o), 0, 0);
      for (const r of [2.3, 3]) for (let i = 0; i < 12; i++) { const a = ((i + 0.5) * Math.PI) / 12; b.box(M.biruMuda, r * 0.27, 0.12, 0.12, Math.cos(a) * r, 3.9 + Math.sin(a) * r * 0.72, 0, 0, 0, Math.atan2(Math.cos(a) * 0.72, -Math.sin(a))); }
      for (let i = 0; i <= 12; i++) { const a = (i * Math.PI) / 12; b.box(M.biruMuda, 0.7, 0.08, 0.08, Math.cos(a) * 2.65, 3.92 + Math.sin(a) * 1.9, 0, 0, 0, Math.atan2(Math.sin(a) * 0.72, Math.cos(a))); }
      for (const s of [-1, 1]) b.solid(0.9, 0.3, s * 2.65, 0);
      b.cyl(M.maroon, 0.5, 0.5, 0.2, 0, 5.9, 0, 16, Math.PI / 2);
    });
    b.box(M.iron, 0.12, 2.4, 0.12, 11, 0, -18.8); b.box(M.iron, 0.12, 2.4, 0.12, 14, 0, -18.8); // papan museum di halaman
    put(sign('MUSEUM KERETA API', { w: 3.4, h: 1.1, bg: '#1f1f1f', fg: '#e8b92e' }), 12.5, 2.4, -18.92, Math.PI);
    for (const x of [-38, -11, 21]) { b.cyl(M.iron, 0.07, 0.11, 4.4, x, 0, -18.4, 8); for (const s of [-0.45, 0.45]) b.add(M.lamp, new THREE.SphereGeometry(0.28, 10, 8), x + s, 4.2, -18.4); b.round(0.2, x, -18.4); }
  }, tinggi(S.x, S.z));
  { const p = dari('stasiun', 34, 0); if (cek('gardu', p.x, p.z, 3)) b.at(p.x, p.z, S.rot + Math.PI / 2, () => { // gardu bertulisan nama museum
    b.box(M.white, 5, 3, 4, 0, 0, 0); b.box(M.plinth, 5.1, 0.7, 4.1, 0, 0, 0); b.gable(M.roofZinc, 5, 4, 1.3, 3, 0.4); b.shape(M.white, [[-2.5, 3], [2.5, 3], [0, 4.3]], 0.15, 0, 0, 1.9); b.solid(5, 4, 0, 0, true);
    put(sign('MUSEUM KERETA API', { w: 4.2, h: 0.6 }), 0, 2.5, 2.08);
  }, tinggi(p.x, p.z)); }
  { const p = dari('stasiun', 30, 7); palem(p.x, p.z); }

  // ----- Gedung Pusat Kebudayaan: air mancur dan pohon besar di Jl. A. Yani -----
  if (cek('air mancur', -76.7, -86.5, 3.5)) b.at(-76.7, -86.5, 0, () => {
    b.cyl(M.biruMuda, 3.6, 3.6, 0.6, 0, -0.05, 0, 28); b.cyl(M.brickWhite, 3.75, 3.75, 0.12, 0, 0.5, 0, 28); b.cyl(M.airKolam, 3.3, 3.3, 0.04, 0, 0.61, 0, 28);
    for (const [r, y] of [[1.3, 0.9], [0.9, 1.6], [0.5, 2.2]]) { b.cyl(M.kuning, r, r * 0.35, 0.35, 0, y, 0, 18); b.cyl(M.kuning, 0.16, 0.2, 0.7, 0, y - 0.45, 0, 10); }
    b.round(3.7, 0, 0, true);
  }, tinggi(-76.7, -86.5));
  pohon(-63.2, -79.5, 2); pohon(-55, -40.5, 1.9); pohon(-62, -49, 1.7);

  // ----- Lapangan Segitiga -----
  for (const [x, z, s] of [[-85, -222, 1.9], [-78, -231, 1.6], [-74, -215, 2.1], [-81, -206, 1.8], [-65, -212, 1.7], [-78, -193, 1.9], [-60, -204, 2], [-49, -194.5, 2.2], [-63, -192, 1.8], [-71, -180, 1.9], [-51, -181.5, 1.7], [-67, -165, 1.8]]) pohon(x, z, s);
  for (const [x, z] of [[-41, -193.5], [-56, -196], [-55, -188], [-62, -181], [-61, -168], [-70, -224], [-68, -156]]) palem(x, z);
  belang(b, [[-66.2, -151], [-75.3, -169], [-90.3, -233.5]]); belang(b, [[-66.2, -151], [-61.9, -152.1], [-58.7, -155.3], [-46.9, -172.9], [-34.3, -196.4], [-22, -206]]);
  const W = [M.biruTua, M.kuning, M.blue, M.red, M.biruMuda], Y = [M.red, M.kuning, M.rose, M.biruTua, null];
  [[-71, -168.5, 1.3], [-74.5, -178, 1.3], [-77.5, -186, 1.35], [-80.5, -199, 1.35], [-84.3, -213, 1.35], [-56.5, -163.5, -1], [-46.5, -178.5, -1.1], [-41.5, -187.5, -1.1], [-52, -207.5, 0.6], [-59.5, -217, 1.4]].forEach(([x, z, r], i) => cek('gerobak', x, z, 1.2) && gerobak(b, x, z, r + Math.PI, W[i % 5], Y[(i * 2) % 5]));
  b.at(-65.6, -155.5, 0.05, () => { // papan nama di ujung segitiga
    for (const s of [-1.9, 1.9]) { b.box(M.kuning, 0.14, 2.9, 0.14, s, 0, 0); b.round(0.15, s, 0); }
    put(sign('LAPANGAN SEGITIGA', { w: 4, h: 0.7, bg: '#fbfaf5', fg: '#8f2a22' }), 0, 2.4, 0.1); b.box(M.brickWhite, 4, 0.75, 0.08, 0, 2.03, 0.02);
  }, tinggi(-65.6, -155.5));
  b.at(PANGGUNG.x, PANGGUNG.z, 0, () => { // panggung bundar dan tiang bendera di depan kantor
    const r = PANGGUNG.r; b.cyl(M.brickWhite, r, r, 1, 0, -0.5, 0, 36); b.cyl(M.concrete, r - 0.3, r - 0.3, 0.06, 0, 0.48, 0, 36); b.round(r, 0, 0, true);
    for (let i = 0; i < 44; i++) b.at(0, 0, (i * Math.PI) / 22, () => b.box(i % 2 ? M.black : M.brickWhite, 1.1, 0.7, 0.25, 0, -0.5, r + 0.7));
    b.cyl(M.nickel, 0.05, 0.09, 11, 3, 0.5, -3, 8); b.box(M.red, 1.8, 0.6, 0.03, 3.95, 10.6, -3); b.box(M.brickWhite, 1.8, 0.6, 0.03, 3.95, 10, -3);
  }, tinggi(PANGGUNG.x, PANGGUNG.z));
  if (janggal.length) console.info('kawasan dilewati', JSON.stringify(janggal));
}

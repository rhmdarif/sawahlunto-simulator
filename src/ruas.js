// Ruas Masjid Agung sampai stasiun menurut Google Street View Februari 2025: jalan dan rel hampir datar di atas tanggul,
// dua jembatan di atas Batang Lunto, pasar yang lebih rendah di sisi timur. Tinggi dan jumlah benda ditaksir dari foto.
import * as THREE from 'three';
import { M } from './materials.js';
import { tinggi, tree, palm, diJalan, kulit, hampar } from './kota.js';

const SUMBU = [[45, 481], [29.5, 431.1], [18.4, 394.6], [9.5, 367.3], [-15.2, 277.7], [-38.6, 193.6], [-66, 114.8]]; // sama dengan peta/olah.py
const REL = [[-64.5, 168.2], [-51.5, 210], [-34.7, 264.9], [-28.5, 280.9], [-8.2, 330.7], [4.4, 369.1], [12.4, 393.6]];
// Titik di sumbu jalan pada z, bergeser o meter ke timur. Bingkai lokal di(): +x ke utara, +z ke timur.
function titik(z, o = 0) {
  let i = 0; while (i < SUMBU.length - 2 && z < SUMBU[i + 1][1]) i++;
  const [ax, az] = SUMBU[i], [cx, cz] = SUMBU[i + 1], l = Math.hypot(cx - ax, cz - az), nx = -(cz - az) / l, nz = (cx - ax) / l, t = (z - az) / (cz - az);
  return { x: ax + (cx - ax) * t + nx * o, z: z + nz * o, rot: Math.atan2(nx, nz) };
}
export function diRuas(x, z) {
  if (z < 135 || z > 482) return false;
  const p = titik(z); return Math.abs(x - p.x) < 18 || (z > 325 && z < 375 && x < p.x && x > p.x - 44);
}
const di = (b, z, o, fn, y) => { const p = titik(z, o); b.at(p.x, p.z, p.rot, fn, y ?? tinggi(p.x, p.z)); };
const jajar = (za, zb, jarak, fn) => { const n = Math.max(1, Math.round((zb - za) / jarak)); for (let i = 0; i < n; i++) fn(za + ((i + 0.5) * (zb - za)) / n, (zb - za) / n * 1.04, i); };
const batang = (b, mat, tebal, p, q) => { // batang lurus antara dua titik lokal
  const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), l = d.length();
  const g = new THREE.BoxGeometry(tebal, tebal, l).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.divideScalar(l)));
  b.add(mat, g, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2);
};

export function atapGonjong(b, L, W, h) {
  const pelana = (l, w, y0, y1, naik) => {
    const n = 14, y = (u) => y1 + naik * Math.abs(u) ** 2.7, e = (u) => y0 + 0.7 * Math.abs(u) ** 2.6, d = (u) => w * (1 - 0.18 * u * u);
    for (let i = 0; i < n; i++) { const u = -1 + (2 * i) / n, v = u + 2 / n; for (const t of [-1, 1]) { const p = [[u * l, e(u), t * d(u)], [v * l, e(v), t * d(v)], [v * l, y(v), 0], [u * l, y(u), 0]]; b.poly(M.gonjongTua, t > 0 ? p : p.reverse()); } }
    for (const s of [-1, 1]) {
      const p = [[s * l * 0.94, e(0.94), -s * d(0.94)], [s * l * 0.94, e(0.94), s * d(0.94)], [s * l * 0.94, y(0.94), 0]]; b.poly(M.wood, s > 0 ? p.reverse() : p);
      b.cyl(M.nickel, 0.02, 0.1, 1.3, s * l, y1 + naik - 0.1, 0, 6);
    }
  };
  pelana(L / 2 + 0.9, W / 2 + 0.8, h - 0.3, h + W * 0.24, 3.4); pelana(L * 0.27, W * 0.3, h + W * 0.1, h + W * 0.24 + 1.4, 3);
}

// Bangunan yang tidak cukup digambar dengan pola rumah biasa. q berurutan dengan muka ke luar; tinggi di sini mutlak.
export function bangunanRuas(b, jenis, q) {
  const n = q.length, dasar = Math.min(...q.map(([x, z]) => tinggi(x, z))) - 0.6; b.poligon(q); b.naik = 0;
  const sisi = (fn) => { for (let k = 0; k < n; k++) { const a = q[k], c = q[(k + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l > 0.3) fn(a, c, l); } };
  const segitiga = (mat, a, c, s0, s1, y, t, o) => { const l = Math.hypot(c[0] - a[0], c[1] - a[1]), ux = (c[0] - a[0]) / l, uz = (c[1] - a[1]) / l, p = (s, v) => [a[0] + ux * s - uz * o, v, a[1] + uz * s + ux * o]; b.segi(mat, [p(s0, y), p(s1, y), p((s0 + s1) / 2, y + t)], [-uz, 0, ux], [[s0, 0], [s1, 0], [(s0 + s1) / 2, t]]); };
  if (jenis === 6) { // pasar: kios di bawah tanggul, dua lantai di atasnya, menara roster bata
    const L1 = 11.6, L2 = 14.9, A = 18;
    sisi((a, c, l) => {
      b.bidang(M.pasir, a, c, 0, l, dasar, A, 0); const m = Math.max(1, Math.round(l / 3.7)), s = l / m;
      for (let i = 0; i < m; i++) {
        const x0 = i * s + 0.3, x1 = (i + 1) * s - 0.3; if (x1 - x0 < 1) continue;
        b.bidang(i % 3 ? M.black : M.terpalTua, a, c, x0, x1, dasar, L1 - 0.6, 0.04);
        if (l > 20 && i % 6 > 3) { b.bidang(M.bata, a, c, x0 + 0.2, x1 - 0.2, L1 + 1, A - 0.6, 0.06); b.bidang(M.pasir, a, c, x0, x1, L2 - 0.25, L2 + 0.15, 0.1); for (let k = 1; k < 3; k++) { const x = x0 + ((x1 - x0) * k) / 3; b.bidang(M.brickWhite, a, c, x - 0.12, x + 0.12, L1 + 1, A - 0.6, 0.11); } continue; }
        for (const y of [L1, L2]) { b.bidang(M.black, a, c, x0, x1, y + 0.95, y + 2.7, 0.04); for (let x = x0 + 0.4; x < x1 - 0.3; x += 0.55) b.bidang(M.plinth, a, c, x, x + 0.22, y + 0.25, y + 0.7, 0.04); }
        if (i % 2) b.teritis(M.hijauPudar, a, c, L1 + 3.05, 0.9);
      }
      for (const y of [L1 - 0.1, L2 - 0.15, A - 0.25]) b.bidang(M.cream, a, c, 0, l, y - 0.2, y + 0.15, 0.13);
      if (l > 20) for (let i = 4; i + 1 < m; i += 6) segitiga(M.pasir, a, c, i * s - 0.4, (i + 2) * s + 0.4, A, 2.5, 0.14);
    });
    b.datar(M.roofZinc, q, A + 0.02);
    for (const [x, z, r, w, d] of [[17.5, 343.7, 0.255, 9.4, 30], [44.6, 369.3, 1.855, 14, 19]]) b.at(x, z, r, () => { b.gable(M.roofZinc, w, d, 3, A + 0.2, 0.7); for (const t of [-1, 1]) b.poly(M.pasir, [[-w / 2 * t, A, d / 2 * t], [w / 2 * t, A, d / 2 * t], [0, A + 3.1, d / 2 * t]]); });
  }
  if (jenis === 10) { // ruko krem bergevel dan berpintu lengkung
    const A = 14.6;
    sisi((a, c, l) => {
      b.bidang(M.pasir, a, c, 0, l, dasar, A, 0); b.bidang(M.cream, a, c, 0, l, 12.2, 12.5, 0.12); b.bidang(M.cream, a, c, 0, l, A - 0.25, A, 0.12);
      const m = Math.floor(l / 3.4), s = l / m;
      for (let i = 0; i < m; i++) { const x = (i + 0.5) * s; b.bidang(M.black, a, c, x - 0.9, x + 0.9, dasar, 10.9, 0.05); if (i % 3 === 1) segitiga(M.black, a, c, x - 0.9, x + 0.9, 10.9, 0.8, 0.05); b.bidang(M.brickWhite, a, c, x - 0.8, x + 0.8, 13, 13.7, 0.06); for (let k = -0.6; k < 0.8; k += 0.4) b.bidang(M.grey, a, c, x + k - 0.08, x + k + 0.08, 13.05, 13.65, 0.08); }
      if (a[0] < 6 && c[0] < 6) for (const [x, w, t] of [[l / 2 - 5, 4.6, 1.5], [l / 2, 5.4, 2.1], [l / 2 + 5, 4.6, 1.5]]) { b.bidang(M.cream, a, c, x - w / 2, x + w / 2, A - 1.6, A + 0.3, 0.16); segitiga(M.cream, a, c, x - w / 2, x + w / 2, A + 0.3, t, 0.16); }
    });
    b.datar(M.roofZinc, q, A - 0.3);
  }
  if (jenis === 11) { // rumah makan setinggi jalan, lantai bawahnya terbuka di atas tiang
    const F = 12.05, A = F + 3.4;
    sisi((a, c, l) => {
      b.bidang(M.black, a, c, 0, l, dasar, F, -0.4); b.bidang(M.grey, a, c, 0, l, F - 0.35, F + 0.95, 0.08); b.bidang(M.white, a, c, 0, l, F + 0.95, A, 0);
      const m = Math.max(1, Math.round(l / 4)), s = l / m;
      for (let i = 0; i < m; i++) { b.bidang(M.white, a, c, i * s, i * s + 0.45, dasar, F, 0.02); if (s > 1.6) b.bidang(M.glass, a, c, i * s + 0.35, (i + 1) * s - 0.35, F + 1.05, A - 0.5, 0.06); b.bidang(M.brickWhite, a, c, i * s - 0.15, i * s + 0.3, F, F + 1.1, 0.14); }
      if (a[0] < -40 && c[0] < -40) b.bidang(M.woodDark, a, c, l / 2 - 1, l / 2 + 1, F, F + 2.4, 0.12);
    });
    const c = [-30.9, 149.2]; b.at(c[0], c[1], 0.27, () => b.hip(M.roofZinc, 28.6, 16.6, 2.4, A - 0.1, 1.2));
  }
}

function pipa(b, z, l, w, i) { // pagar jembatan: pipa biru dan tiang aneka warna
  b.box([M.jingga, M.black, M.kuning][i % 3], 0.3, 1, 0.24, l, 0.1, z);
  for (const y of [0.5, 0.95]) b.box(M.biruMuda, w + 0.05, 0.1, 0.1, l + w / 2, y, z);
}
function globe(b, x, z) { b.cyl(M.kuning, 0.05, 0.08, 3.6, x, 0, z, 8); for (const [o, h] of [[-0.35, 3.3], [0.35, 3.3], [0, 3.75]]) b.add(M.lamp, new THREE.SphereGeometry(0.2, 10, 8), x + o, h, z); }
function jembatanLunto(b, d) { // jembatan jalan
  const rot = Math.atan2(-(d.bz - d.az), d.bx - d.ax), L = d.l + 0.6;
  b.at((d.ax + d.bx) / 2, (d.az + d.bz) / 2, rot, () => {
    b.box(M.concrete, L, 0.35, d.w, 0, -0.42, 0); b.box(M.road, L, 0.06, 6.4, 0, -0.06, 0);
    for (const t of [-1, 1]) {
      b.box(M.concrete, L, 0.22, 0.75, 0, -0.07, t * (d.w / 2 - 0.4)); b.box(M.grey, L, 1.1, 0.4, 0, -1.5, t * 2.6);
      const n = 14, w = L / n; for (let i = 0; i < n; i++) pipa(b, t * (d.w / 2 - 0.18), -L / 2 + i * w, w, i);
      for (const x of [-L / 4, L / 4]) globe(b, x, t * (d.w / 2 + 0.1));
    }
    for (const s of [-1, 1]) b.box(M.stone, 1.6, 5.4, d.w, s * (L / 2 - 5.5), -5.9, 0);
  }, d.y);
}
function jembatanRel(b, d) { // rangka baja lengkung, simpul biru
  const rot = Math.atan2(-(d.bz - d.az), d.bx - d.ax), L = d.l + 1, n = 10, w = (d.l - 3) / n, tg = (i) => 4.3 * (1 - (2 * i / n - 1) ** 4) ** 0.8;
  b.at((d.ax + d.bx) / 2, (d.az + d.bz) / 2, rot, () => {
    for (const o of [-0.55, 0.55]) { b.box(M.iron, L, 0.12, 0.09, 0, 0.13, o); b.box(M.biruTua, L, 0.5, 0.16, 0, -0.55, o); }
    for (let x = -L / 2 + 0.4; x < L / 2; x += 0.9) b.box(M.woodDark, 0.26, 0.12, 2.6, x, -0.04, 0);
    for (const t of [-1.75, 1.75]) {
      b.box(M.railCar, L - 2, 0.45, 0.22, 0, -0.5, t);
      const p = (i) => [-(d.l - 3) / 2 + i * w, tg(i), t], k = (i) => [p(i)[0], -0.2, t];
      for (let i = 0; i < n; i++) {
        batang(b, M.baja, 0.3, p(i), p(i + 1));
        if (i) { batang(b, M.baja, 0.2, k(i), p(i)); b.box(M.biruTua, 0.6, 0.7, 0.28, k(i)[0], -0.35, t); }
        if (i && i < n - 1) batang(b, M.baja, 0.13, ...(i < n / 2 ? [p(i), k(i + 1)] : [k(i), p(i + 1)]));
      }
    }
    for (let i = 3; i <= n - 3; i++) { const x = -(d.l - 3) / 2 + i * w; batang(b, M.biruTua, 0.14, [x, tg(i), -1.75], [x, tg(i) + 0.5, 0]); batang(b, M.biruTua, 0.14, [x, tg(i) + 0.5, 0], [x, tg(i), 1.75]); }
    for (const s of [-1, 1]) b.box(M.stone, 1.6, 5.4, 4.4, s * (L / 2 - 6), -6, 0);
  }, d.y);
}
function jembatanOrang(b, d) { // jembatan orang ke lantai atas pasar
  const rot = Math.atan2(-(d.bz - d.az), d.bx - d.ax);
  b.at((d.ax + d.bx) / 2, (d.az + d.bz) / 2, rot, () => {
    b.box(M.grey, d.l + 1.2, 0.25, d.w, 0, -0.25, 0);
    for (const t of [-1, 1]) for (let x = -d.l / 2; x < d.l / 2; x += 1.5) { b.box(M.rust, 0.08, 1.1, 0.08, x, 0, t * (d.w / 2 - 0.05)); for (const y of [0.35, 0.7, 1.05]) b.box(M.jingga, 1.55, 0.05, 0.05, x + 0.75, y, t * (d.w / 2 - 0.05)); }
    for (let x = -d.l / 2 + 0.3; x < d.l / 2; x += 3.2) { for (const t of [-1, 1]) b.box(M.baja, 0.08, 2.5, 0.08, x, 0, t * (d.w / 2 - 0.05)); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI, c = a + Math.PI / 6, r = d.w / 2; batang(b, M.baja, 0.07, [x, 2.5 + Math.sin(a) * 0.5, Math.cos(a) * r], [x, 2.5 + Math.sin(c) * 0.5, Math.cos(c) * r]); } }
    for (const x of [-d.l / 4, d.l / 4]) b.box(M.concrete, 0.5, 5, 0.5, x, -5.2, 0);
    b.box(M.woodDark, 0.15, 2.4, 1.8, d.l / 2 + 0.35, 0, 0);
  }, d.y);
}

function mobil(b, z, o, mat, putar = 0) {
  di(b, z, o, () => b.at(0, 0, putar, () => {
    b.box(mat, 3.9, 0.62, 1.65, 0, 0.35, 0); b.box(M.glass, 2.5, 0.55, 1.5, -0.25, 0.97, 0); b.box(mat, 2.3, 0.08, 1.45, -0.25, 1.5, 0);
    for (const x of [-1.2, 1.2]) for (const t of [-0.75, 0.75]) b.cyl(M.black, 0.32, 0.32, 0.2, x, 0.22, t, 12, Math.PI / 2);
    b.solid(4, 1.8);
  }));
}

export function ruasMasjid(b, dek) {
  const janggal = [], cek = (nama, z, o, r) => { const p = titik(z, o); if (b.kena(p.x, p.z, r) || diJalan(p.x, p.z, r - 1.2)) { janggal.push([nama, z, o]); return false; } return true; };
  const [jl, rl, og, teras] = [2, 3, 4, 5].map((k) => dek.find((d) => d.jenis === k));
  jembatanLunto(b, jl); jembatanRel(b, rl); jembatanOrang(b, og);

  // Bahu tanah lebar tempat parkir di antara jalan dan rel, dan lapangan di barat rel
  const P = (z, o) => { const p = titik(z, o); return [p.x, p.z]; };
  hampar(b, M.tanahPadat, [P(170, -3), P(262, -3), [-33.4, 262], [-48.7, 211], [-61.5, 169]], 0.07);
  hampar(b, M.tanahPadat, [P(262, -3), P(326, -3), [-7.2, 325], [-26, 279], [-33.4, 262]], 0.07);
  hampar(b, M.tanahPadat, [P(332, -20), P(372, -20), P(372, -43), P(332, -43)], 0.05);
  hampar(b, M.tanahPadat, [P(376, -7.5), P(396, -8.5), P(396, -13), P(376, -13)], 0.06);
  hampar(b, M.tanahPadat, [P(134, 3), P(190, 3), P(190, 6.2), P(134, 6.2)], 0.07); hampar(b, M.tanahPadat, [P(311, 3), P(391, 3), P(391, 6.2), P(311, 6.2)], 0.07);
  // Marka: garis tepi dan putus-putus di dekat stasiun, zebra di depan gerbang selatannya
  const garis = (z0, z1, o, w) => { for (let z = z0; z < z1; z += 2.5) { const e = Math.min(z1, z + 2.5); kulit(b, M.marka, [P(z, o - w / 2), P(e, o - w / 2), P(e, o + w / 2), P(z, o + w / 2)], 0.15); } };
  for (const o of [-2.8, 2.8]) garis(166, 236, o, 0.14);
  for (let z = 166; z < 330; z += 6) garis(z, z + 2.6, 0, 0.13);
  for (let o = -2.6; o < 3; o += 0.85) garis(159, 162.5, o, 0.45);

  // Tembok penahan di tepi timur tanggul
  const tembok = (z0, z1, o, atas, mat = M.concrete) => jajar(z0, z1, 2.6, (z, w) => { const p = titik(z, o + 1.4), q = titik(z, 3), y = tinggi(q.x, q.z), h = Math.max(0.5, y - tinggi(p.x, p.z) + 0.8); di(b, z, o, () => { b.box(mat, w, h + atas, 1.1, 0, -h, 0); b.solid(w, 1.1); }, y); });
  tembok(134, 143.5, 7.2, 0.15); tembok(163.5, 182.4, 7.2, 0.15); tembok(268, 309, 7.2, 0.95, M.pasir); tembok(332, 379.6, 7.2, 0.12); tembok(383.6, 391, 7.2, 0.12); tembok(449, 461, 5.9, 0.7);
  jajar(268, 309, 5.2, (z) => di(b, z, 7.2, () => { b.box(M.cream, 0.5, 1.25, 1.3, 0, 0, 0); b.box(M.grey, 0.6, 0.14, 1.4, 0, 1.25, 0); }, tinggi(titik(z, 5).x, titik(z, 5).z)));
  jajar(333, 379, 3.1, (z) => di(b, z, 6.9, () => b.box(M.concrete, 0.75, 0.75, 0.75, 0, 0.1, 0), 11.5));
  jajar(134, 182, 3, (z, w, i) => di(b, z, 6.5, () => { b.box(M.nickel, w, 0.32, 0.08, 0, 0.45, 0); if (i % 2) b.box(M.grey, 0.14, 0.75, 0.14, 0, 0, 0.1); }));
  // Bak bunga hijau di ujung selatan jembatan
  for (const [z, o] of [[437, 4.2], [441.2, 4.2], [445.4, 4.2], [449.6, 4.2], [453.8, 4.2], [437, -4.1], [441.2, -4.1]]) di(b, z, o, () => {
    b.box(M.brickWhite, 2.7, 0.75, 0.9, 0, -0.1, 0); b.box(M.hijauPudar, 2.9, 0.16, 1.1, 0, 0.62, 0); b.box(M.leafDark, 2.5, 0.22, 0.7, 0, 0.76, 0); for (let x = -1; x < 1.2; x += 0.5) b.box(M.rose, 0.1, 0.1, 0.1, x, 1, (x * 3) % 0.3); b.solid(2.9, 1.1);
  });
  for (const o of [3.45, -3.45]) jajar(435, 456, 3, (z, w) => di(b, z, o, () => b.box(M.kuning, w, 0.22, 0.2, 0, 0, 0)));

  // Patok kuning hitam dan kanstin di antara rel dan bahu jalan
  let sisa = 0, no = 0;
  for (let i = 1; i < REL.length; i++) {
    const [ax, az] = REL[i - 1], [cx, cz] = REL[i], l = Math.hypot(cx - ax, cz - az), ux = (cx - ax) / l, uz = (cz - az) / l, rot = Math.atan2(-uz, ux);
    for (let s = sisa; s < l; s += 2.5) { const x = ax + ux * s + uz * 2.5, z = az + uz * s - ux * 2.5; no++; if (diJalan(x, z, 0.1) && x > titik(z, -4.6).x) continue; b.at(x, z, rot, () => { b.box(M.grey, 2.55, 0.28, 0.22, 0, -0.1, 0); if (z > 235 && no % 2) { b.box(M.kuning, 0.2, 1, 0.2, 0, 0, 0); b.box(M.black, 0.21, 0.32, 0.21, 0, 0.35, 0); b.round(0.15); } }, tinggi(x, z)); }
    sisa = (2.5 - ((l - sisa) % 2.5)) % 2.5;
  }

  // Tiang listrik dan kabelnya
  const TIANG = [146, 176, 190, 240, 272, 300, 331, 356, 388, 436, 463].map((z) => ({ z, ...titik(z, z > 389 || (z > 189 && z < 266) ? 4.9 : 5.3) })), H = 9.4;
  for (const [i, t] of TIANG.entries()) b.at(t.x, t.z, t.rot, () => {
    b.cyl(i % 3 ? M.rust : M.grey, 0.13, 0.19, H + 0.5, 0, 0, 0, 8); for (const y of [H - 0.1, H - 1.1]) b.box(M.woodDark, 0.12, 0.14, 1.9, 0, y, 0); b.round(0.22);
    if (i % 3 === 1) { b.box(M.nickel, 0.09, 0.09, 1.9, 0, 7.4, -0.95); b.box(M.grey, 0.28, 0.14, 0.6, 0, 7.3, -2); }
    if (t.z > 270 && t.z < 273) b.box(M.grey, 0.8, 1.1, 0.7, 0, 5.6, 0.5);
  }, tinggi(t.x, t.z));
  for (let i = 1; i < TIANG.length; i++) {
    const p = TIANG[i - 1], q = TIANG[i], yp = tinggi(p.x, p.z), yq = tinggi(q.x, q.z), c = Math.sin(p.rot), s = Math.cos(p.rot);
    for (const [o, h] of [[-0.8, H], [0, H], [0.8, H], [-0.6, H - 1], [0.6, H - 1], [0, H - 2.2]]) {
      const f = (t) => [p.x + (q.x - p.x) * t + c * o, yp + (yq - yp) * t + h - 4 * t * (1 - t) * 0.7, p.z + (q.z - p.z) * t + s * o];
      for (let k = 0; k < 5; k++) batang(b, M.kabel, 0.035, f(k / 5), f((k + 1) / 5));
    }
  }

  // Teras krem di atas kios, setinggi jalan
  const T = 11.85, dt = (z, o, fn) => di(b, z, o, fn, T);
  jajar(193, 264, 3.55, (z, w, i) => dt(z, 12, () => {
    b.box(M.grey, w, 0.3, 8.8, 0, -0.31, 0);
    b.box(M.pasir, w, 4, 0.3, 0, -4.2, 4.2); b.box(i % 2 ? M.maroon : M.black, w - 0.9, 2.3, 0.1, 0, -3.3, 4.37); b.solid(w, 0.4, 0, 4.2);
    b.box(M.pasir, w, 0.85, 0.25, 0, 0, 4.25); b.box(M.cream, 0.4, 1.1, 0.45, w / 2, 0, 4.25);
    if (i < 12 || i > 13) { b.box(M.pasir, w, 0.95, 0.25, 0, -0.1, -4.35); b.box(M.cream, 0.42, 1.25, 0.45, w / 2, -0.1, -4.35); b.cyl(M.grey, 0.12, 0.2, 0.2, w / 2, 1.15, -4.35, 8); b.solid(w, 0.3, 0, -4.35); }
  }));
  for (const [z, r] of [[193, 1], [264, -1]]) dt(z, 12, () => { b.box(M.pasir, 0.3, 5, 8.8, 0, -4.2, 0); b.solid(0.4, 8.8); });
  dt(252.6, 12.2, () => { // deret toko putih berpintu lipat
    b.box(M.white, 19, 3.3, 7.4, 0, 0, 0); b.solid(19, 7.6, 0, 0, true); b.poly(M.roofZinc, [[-9.9, 3.2, 4.1], [9.9, 3.2, 4.1], [9.9, 4, -4.9], [-9.9, 4, -4.9]]); b.box(M.brickWhite, 19.6, 0.55, 0.12, 0, 3.35, -4.7);
    for (let x = -7.4; x < 8; x += 3.7) { b.box(M.maroon, 3, 2.4, 0.12, x, 0, -3.72); for (let k = -1.2; k < 1.4; k += 0.4) b.box(M.black, 0.04, 2.4, 0.16, x + k, 0, -3.72); for (let k = -1.2; k < 1.4; k += 0.6) b.box(M.black, 0.16, 0.3, 0.14, x + k, 2.65, -3.72); }
  });
  dt(202.5, 12.2, () => { b.box(M.white, 18, 3.1, 7, 0, 0, 0.3); b.solid(18, 7.6, 0, 0.1, true); b.at(0, 0, 0, () => b.hip(M.roofZinc, 18, 7, 1.5, 3.1, 0.9)); for (let x = -7; x < 8; x += 3.5) b.box(M.glass, 2.9, 1.5, 0.12, x, 1.2, -3.24); b.box(M.grey, 18.1, 0.9, 0.1, 0, 0.1, -3.24); });
  dt(222, 12, () => { for (const x of [-7, -2.4, 2.4, 7]) for (const z of [-3.2, 3.4]) b.box(M.nickel, 0.14, 3.2, 0.14, x, 0, z); b.box(M.nickel, 15.4, 0.12, 8.4, 0, 3.2, 0, 0, 0.05); b.box(M.brickWhite, 5, 2.2, 0.2, 2, 0, 3.7); for (const x of [-4.5, -1, 3]) { b.box(M.wood, 1.3, 0.08, 0.7, x, 0.72, 1.4); for (const k of [-0.5, 0.5]) b.box(M.woodDark, 0.08, 0.72, 0.6, x + k, 0, 1.4); for (const t of [0.6, 2.2]) b.box(M.jingga, 1.1, 0.42, 0.28, x, 0, t); } });

  // Gapura beratap kisi dan tangga turun ke pasar
  di(b, 186, 8.2, () => {
    for (const x of [-1.9, 1.9]) for (const z of [-1.6, 1.6]) { b.box(M.white, 0.75, 3.4, 0.75, x, 0, z); b.box(M.black, 0.8, 0.8, 0.8, x, 0, z); b.solid(0.75, 0.75, x, z); }
    for (const z of [-1.6, 1.6]) b.box(M.white, 4.55, 0.9, 0.75, 0, 3.2, z); for (const x of [-1.9, 1.9]) b.box(M.white, 0.75, 0.9, 3.9, x, 3.2, 0);
    for (let i = 0; i < 9; i++) { const r = 2.6 * (1 - i / 9), y = 4.1 + i * 0.36; for (const s of [-1, 1]) { b.box(M.rust, r * 2, 0.08, 0.1, 0, y, s * r); b.box(M.rust, 0.1, 0.08, r * 2, s * r, y, 0); } }
    for (const x of [-1, 1]) for (const z of [-1, 1]) batang(b, M.rust, 0.1, [x * 2.6, 4.1, z * 2.6], [0, 7.4, 0]);
  }, 11.85);
  for (let i = 0; i < 18; i++) di(b, 186, 9.4 + i * 0.5, () => { b.box(M.concrete, 5, 0.9, 0.52, 0, -0.7, 0); if (i % 3 === 0) for (const x of [-2.5, 2.5]) b.box(M.iron, 0.07, 1.1, 0.07, x, 0, 0); });
  for (const o of [9.6, 14]) for (const x of [-2.5, 2.5]) di(b, 186, o + 2.2, () => b.solid(0.15, 4.4, x, 0));

  // Tenda, kios, mobil, dan pohon palem di bahu barat
  for (const [z, o, mat] of [[205, -8.2, M.terpal], [212.5, -8.2, M.terpal], [226, -8, M.terpalTua], [233, -8, M.terpal]]) if (cek('tenda', z, o, 2.4)) di(b, z, o, () => {
    for (let i = 0; i < 6; i++) { const f = (k) => [Math.cos((k / 6) * Math.PI) * 2.2, 2.1 + Math.sin((k / 6) * Math.PI) * 0.9], [x0, y0] = f(i), [x1, y1] = f(i + 1); b.poly(mat, [[3, y0, x0], [3, y1, x1], [-3, y1, x1], [-3, y0, x0]]); }
    for (const x of [-2.9, 2.9]) for (const t of [-2.1, 2.1]) b.cyl(M.nickel, 0.04, 0.04, 2.2, x, 0, t, 6);
    b.box(M.brickWhite, 3.4, 0.9, 0.8, 0.6, 0, 1.4); b.box(M.glass, 3.4, 0.6, 0.7, 0.6, 0.9, 1.4); b.box(M.terpalTua, 5.8, 1.5, 0.05, 0, 0.5, -2.1); b.solid(6, 4.4);
  });
  for (const [z, o, mat, w] of [[242, -6.6, M.roofZinc, 5.5], [249, -6.8, M.biruTua, 2.6]]) if (cek('kios', z, o, 2)) di(b, z, o, () => { b.box(w > 3 ? M.wood : M.biruTua, w, 2.3, 2.6, 0, 0, 0); b.box(M.black, w - 0.8, 1, 0.1, 0, 1, 1.32); b.box(mat, w + 1, 0.1, 3.8, 0, 2.45, 0.3, 0, 0.12); b.solid(w, 2.7); });
  [[262, -7, M.brickWhite, 0.2], [267.5, -7, M.brickWhite, 0.2], [298, -6.4, M.red, 0.4], [320, -5.3, M.railCar, 0], [198, -10.4, M.brickWhite, 0.9]].forEach(([z, o, m, r]) => cek('mobil', z, o, 1.6) && mobil(b, z, o, m, r));
  if (cek('truk', 180, -9, 2.6)) di(b, 180, -9, () => { b.box(M.kuning, 5, 1.7, 2.1, -0.9, 0.9, 0); b.box(M.black, 5.1, 0.9, 2.2, -0.9, 2.6, 0); b.box(M.kuning, 1.6, 1.7, 2, 2.6, 0.6, 0); b.box(M.glass, 0.1, 0.7, 1.7, 3.4, 1.4, 0); for (const x of [-2.4, 2.3]) for (const t of [-0.9, 0.9]) b.cyl(M.black, 0.45, 0.45, 0.3, x, 0.3, t, 12, Math.PI / 2); b.solid(7, 2.3); });
  for (const [z, o] of [[176, -31], [186, -30], [197, -28], [208, -27], [233, 5.6], [256, 5.6], [394, -5.2]]) if (cek('palem', z, o, 0.4)) { const p = titik(z, o); b.at(p.x, p.z, 0, () => palm(b, 0, 0), tinggi(p.x, p.z)); }

  // Lapangan di barat rel: pagar pipa, gawang, dan lampu sorot
  const pagar = (z0, z1, o) => jajar(z0, z1, 3, (z, w) => di(b, z, o, () => { b.box(M.brickWhite, 0.09, 1.7, 0.09, 0, 0, 0); for (const y of [0.9, 1.65]) b.box(M.brickWhite, w, 0.06, 0.06, 0, y, 0); b.solid(w, 0.15); }));
  pagar(338, 370, -18);
  for (const z of [336, 368]) di(b, z, -31, () => { for (const t of [-1.6, 1.6]) { b.box(M.brickWhite, 0.1, 2, 0.1, 0, 0, t); b.round(0.1, 0, t); } b.box(M.brickWhite, 0.1, 0.1, 3.3, 0, 2, 0); });
  for (const [z, o] of [[338, -17], [366, -17], [305, -26], [285, -25]]) if (cek('sorot', z, o, 0.4)) di(b, z, o, () => { b.cyl(M.nickel, 0.07, 0.12, 8, 0, 0, 0, 8); b.box(M.grey, 0.3, 0.3, 1.8, 0, 7.9, 0); b.round(0.2); });

  // Taman kecil di seberang masjid
  for (const [z, o, s] of [[471, 10.5, 1.1], [476, 14, 0.9]]) if (cek('pohon', z, o, 0.6)) { const p = titik(z, o); b.at(p.x, p.z, 0, () => tree(b, 0, 0, s, true), tinggi(p.x, p.z) - 0.1); }
  for (const [z, o] of [[468, 7], [471, 7.2], [474, 7.4], [477, 7.6]]) if (cek('perdu', z, o, 0.6)) di(b, z, o, () => { b.add(z % 2 ? M.leaf : M.leafDark, new THREE.IcosahedronGeometry(0.75, 1), 0, 0.5, 0); b.round(0.6); });
  if (janggal.length) console.info('ruas dilewati', JSON.stringify(janggal));
}

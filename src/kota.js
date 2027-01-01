// Bagian kota yang dibangun langsung dari data peta: tanah, jalan, sungai, rel, bangunan biasa, bukit.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import P from './peta-data.js';
import { M, rnd, sign } from './materials.js';
import { Petak } from './builder.js';
import { PELATARAN } from './kawasan.js';
import { kotaTua, rukoGonjong, tribun, diKotaTua } from './kotatua.js';
import { POINTS } from './content.js';
import { petakPita } from './lintasan.js';
import { ruasMasjid, bangunanRuas, atapGonjong, diRuas } from './ruas.js';

export const SUNGAI = 4.6; // setengah lebar
export const lebarJalan = (w) => (w >= 5.5 ? w + 2.4 : w); // termasuk trotoar
export const pasang = (q) => { const o = []; for (let i = 0; i < q.length; i += 2) o.push([q[i], q[i + 1]]); return o; };
const ruas = (list, r) => list.flatMap((q) => { const p = pasang(q); return p.slice(1).map((b, i) => ({ ax: p[i][0], az: p[i][1], bx: b[0], bz: b[1], r })); });
export const jarakRuas = (s, x, z) => {
  const dx = s.bx - s.ax, dz = s.bz - s.az, t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / (dx * dx + dz * dz || 1e-9)));
  return Math.hypot(x - s.ax - t * dx, z - s.az - t * dz);
};
const air = new Petak(), lintas = new Petak();
for (const s of ruas(P.sungai, SUNGAI)) air.ruas(s, 14);
P.jalan.forEach(([w, q], no) => { for (const s of ruas([q], w < 2.5 ? 1.3 : lebarJalan(w) / 2)) lintas.ruas({ ...s, jalan: true, w, no }, 6); });
for (const s of ruas(P.rel, 1.5)) lintas.ruas(s, 6);

export const jarakSungai = (x, z) => air.di(x, z).reduce((m, s) => Math.min(m, jarakRuas(s, x, z)), 99);
export const diJalan = (x, z, lebih = 0) => lintas.di(x, z).some((s) => jarakRuas(s, x, z) < s.r + lebih);

// Titik ini berada di aspal jalan lain? `no` = jalan yang sedang digambar.
export const diAspal = (x, z, no, r = 0) => lintas.di(x, z).some((s) => s.no !== no && !P.jalan[no]?.[4].includes(s.no) && jarakRuas(s, x, z) < (s.jalan ? s.w / 2 : 1.6) + r);

const K = P.kontur, NX = K.x.length;
const kolom = (a, v) => { let i = 0, j = a.length - 2; while (i < j) { const m = (i + j + 1) >> 1; if (a[m] <= v) i = m; else j = m - 1; } return i; };
// Tinggi tanah persis seperti segitiga yang digambar, supaya kaki, jalan, dan rumah menempel.
export function tinggi(x, z) {
  const i = kolom(K.x, x), j = kolom(K.z, z), f = Math.max(0, Math.min(1, (x - K.x[i]) / (K.x[i + 1] - K.x[i]))), g = Math.max(0, Math.min(1, (z - K.z[j]) / (K.z[j + 1] - K.z[j])));
  const a = j * NX + i, h = K.h, b = h[a + 1], c = h[a + NX];
  return (f + g <= 1 ? h[a] + f * (b - h[a]) + g * (c - h[a]) : h[a + NX + 1] + (1 - f) * (c - h[a + NX + 1]) + (1 - g) * (b - h[a + NX + 1])) / 10;
}
// Jembatan jalan stasiun-silo adalah lantai kedua. Kaki dianggap di atas dek kalau sudah setinggi dek; selain itu di tanah.
const DEK = P.dek.map(([w, jenis, q, y]) => ({ w, jenis, rel: jenis === 1 || jenis === 3, y, l: Math.hypot(q[2] - q[0], q[3] - q[1]), ax: q[0], az: q[1], bx: q[2], bz: q[3] }));
const dekDi = (x, z, y) => DEK.find((d) => {
  if (d.rel || !(y > d.y - 2.5)) return false;
  const ux = (d.bx - d.ax) / d.l, uz = (d.bz - d.az) / d.l, s = (x - d.ax) * ux + (z - d.az) * uz;
  return s > -0.5 && s < d.l + 0.5 && Math.abs((x - d.ax) * uz - (z - d.az) * ux) < d.w / 2 - 0.45;
});
export const diDek = (x, z, y) => !!dekDi(x, z, y);
// Jl. atas di samping jembatan (TANGGUL) digambar datar setinggi 11,94 m walau tanah di bawahnya sudah menurun.
const TANGGUL = 1451347214, TINGGI_TANGGUL = 11.94, Q = P.jalan.find((j) => j[3] === TANGGUL)[1];
const LERENG = Q.slice(2).flatMap((_, i) => (i % 2 ? [] : [{ ax: Q[i], az: Q[i + 1], bx: Q[i + 2], bz: Q[i + 3] }]));
const diTanggul = (x, z) => LERENG.some((s) => jarakRuas(s, x, z) < 3.7);
export const pijak = (x, z, y) => {
  const dek = dekDi(x, z, y)?.y; if (dek !== undefined) return dek;
  const t = tinggi(x, z);
  return x > -130 && x < -95 && z > -50 && z < 60 && TINGGI_TANGGUL > t && y > TINGGI_TANGGUL - 1 && diTanggul(x, z) ? TINGGI_TANGGUL : t;
};
const boleh = (x, z) => K.boleh[(kolom(K.z, z)) * NX + kolom(K.x, x)] === '1';
// Air hanya bisa diseberangi lewat jembatan; hutan di luar permukiman menjadi batas kota.
export const terhalangAlam = (x, z) => !boleh(x, z) || (jarakSungai(x, z) < SUNGAI + 0.6 && !lintas.di(x, z).some((s) => jarakRuas(s, x, z) < s.r - 0.35));

export const kulit = (b, mat, pts, y) => b.segi(mat, pts.map(([x, z]) => [x, tinggi(x, z) + y, z]), [0, 1, 0], pts.map(([x, z]) => [x, -z]));
// Pita jalan dipotong kecil-kecil supaya mengikuti lengkung tanah.
function pita(b, mat, pts, w, y) {
  const m = Math.ceil(w / 2.6);
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i], l = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l, nz = (bx - ax) / l, n = Math.ceil(l / 2.6);
    const t = (k, j) => { const o = (j / m - 0.5) * w; return [ax + ((bx - ax) * k) / n + nx * o, az + ((bz - az) * k) / n + nz * o]; };
    for (let k = 0; k < n; k++) for (let j = 0; j < m; j++) kulit(b, mat, [t(k, j + 1), t(k + 1, j + 1), t(k + 1, j), t(k, j)], y);
  }
  for (const [x, z] of pts) { // sambungan tikungan
    const r = (q, i) => [x + Math.cos(i * Math.PI / 6) * w * q, z - Math.sin(i * Math.PI / 6) * w * q];
    for (let i = 0; i < 12; i++) { kulit(b, mat, [[x, z], r(0.25, i), r(0.25, i + 1)], y); kulit(b, mat, [r(0.25, i), r(0.5, i), r(0.5, i + 1), r(0.25, i + 1)], y); }
  }
}
// Jalan: pita menerus dengan tikungan mulus. Trotoar (y rendah) diturunkan di bawah aspal jalan lain supaya tidak menembus.
function pitaJalan(b, mat, q, w, y, sambung, datar) {
  const naik = (x, z) => (y > 0.1 ? y : lintas.di(x, z).some((s) => s.jalan && jarakRuas(s, x, z) < s.w / 2 - 0.5) ? -0.2 : y);
  for (const p of petakPita(q, w, sambung)) b.segi(mat, p.map(([x, z]) => [x, (datar ? Math.max(tinggi(x, z), TINGGI_TANGGUL) : tinggi(x, z)) + naik(x, z), z]), [0, 1, 0], p.map(([x, z]) => [x, -z]));
}
// Potong bidang cembung menjadi petak 2,5 m.
export function hampar(b, mat, poli, y) {
  const potong = (q, s, v, arah) => { const o = [], d = (p) => (p[s] - v) * arah; q.forEach((p, i) => { const r = q[(i + 1) % q.length], a = d(p), c = d(r); if (a >= 0) o.push(p); if (a * c < 0) o.push([0, 1].map((k) => p[k] + ((r[k] - p[k]) * a) / (a - c))); }); return o; };
  const xs = poli.map((p) => p[0]), zs = poli.map((p) => p[1]);
  for (let x = Math.min(...xs); x < Math.max(...xs); x += 2.5) for (let z = Math.min(...zs); z < Math.max(...zs); z += 2.5) {
    let q = potong(potong(poli, 0, x, 1), 0, x + 2.5, -1); q = potong(potong(q, 1, z, 1), 1, z + 2.5, -1);
    if (q.length < 3) continue;
    if (q.reduce((a, p, i) => { const r = q[(i + 1) % q.length]; return a + p[0] * r[1] - r[0] * p[1]; }, 0) > 0) q.reverse();
    kulit(b, mat, q, y);
  }
}

export function bangunKota(scene, b, sentuh) {
  // Tanah mengikuti kontur; alur sungai dilubangi lewat topeng.
  const sisi = 2048, bx = -420, bz = -480, bw = 1100;
  const c = document.createElement('canvas'); c.width = c.height = sisi;
  const g = c.getContext('2d'), k = sisi / bw;
  g.fillStyle = '#fff'; g.fillRect(0, 0, sisi, sisi); g.strokeStyle = '#000'; g.lineWidth = SUNGAI * 2 * k; g.lineJoin = 'round';
  for (const q of P.sungai) { g.beginPath(); pasang(q).forEach(([x, z]) => g.lineTo((x - bx) * k, (z - bz) * k)); g.stroke(); }
  const topeng = new THREE.CanvasTexture(c); topeng.channel = 1; topeng.generateMipmaps = false; topeng.minFilter = THREE.LinearFilter;
  const pos = [], uv = [], uv1 = [], idx = [], NZ = K.z.length;
  K.z.forEach((z, j) => K.x.forEach((x, i) => { pos.push(x, K.h[j * NX + i] / 10, z); uv.push(x, z); uv1.push((x - bx) / bw, 1 - (z - bz) / bw); }));
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, d = a + NX; idx.push(a, d, a + 1, a + 1, d, d + 1); }
  const tanah = new THREE.BufferGeometry();
  for (const [n, a, s] of [['position', pos, 3], ['uv', uv, 2], ['uv1', uv1, 2]]) tanah.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
  tanah.setIndex(idx); tanah.computeVertexNormals();
  const rumput = M.grass.clone(); rumput.alphaMap = topeng; rumput.alphaTest = 0.5;
  const mt = new THREE.Mesh(tanah, rumput); mt.receiveShadow = true; mt.castShadow = true; scene.add(mt);
  for (const q of P.sungai) pita(b, M.air, pasang(q), SUNGAI * 2 + 0.6, -1.9);

  hampar(b, M.paving, [[-93, 20], [-82, -19], [10, -28], [24, 10], [52, 185], [58, 262], [4, 268]], 0.05); // kawasan pasar
  hampar(b, M.ubin, PELATARAN.masjid, 0.06); hampar(b, M.paving, PELATARAN.segitiga, 0.05);
  for (const [w, q, gaya, id, sambung] of P.jalan) {
    const datar = id === TANGGUL;
    if (w >= 5) pitaJalan(b, gaya === 2 || gaya === 4 ? M.trotoar : gaya === 5 ? M.paving : M.tanahPadat, q, w + (gaya === 5 ? 9 : 2.4), 0.08, sambung, datar);
    pitaJalan(b, w < 2.5 ? M.paving : M.road, q, w, 0.12, sambung, datar);
  }

  // Tanggul di kedua sisi sungai
  const segAir = ruas(P.sungai, SUNGAI);
  for (const s of segAir) {
    const l = Math.hypot(s.bx - s.ax, s.bz - s.az), ux = (s.bx - s.ax) / l, uz = (s.bz - s.az) / l, n = Math.ceil((l + 2) / 2.5), step = (l + 2) / n, rot = Math.atan2(-uz, ux);
    for (const t of [-1, 1]) for (let i = 0; i < n; i++) {
      const d = -1 + (i + 0.5) * step, x = s.ax + ux * d - uz * t * SUNGAI, z = s.az + uz * d + ux * t * SUNGAI;
      if (segAir.some((o) => o !== s && jarakRuas(o, x, z) < SUNGAI - 0.4)) continue;
      b.at(x, z, rot, () => b.box(M.stone, step + 0.1, diJalan(x, z, 0.4) ? 2.9 : 3.2, 0.7, 0, -2.95, 0), tinggi(x, z));
    }
  }
  // Jembatan: di mana pun jalan atau rel melintas di atas air
  const lantai = (s, w, rel) => {
    const l = Math.hypot(s.bx - s.ax, s.bz - s.az), n = Math.ceil(l / 2), ux = (s.bx - s.ax) / l, uz = (s.bz - s.az) / l, rot = Math.atan2(-uz, ux);
    for (let i = 0; i < n; i++) {
      const d = ((i + 0.5) * l) / n, x = s.ax + ux * d, z = s.az + uz * d, tepi = (t) => jarakSungai(x - uz * t * w / 2, z + ux * t * w / 2);
      if (Math.min(tepi(-1), tepi(1), jarakSungai(x, z)) > SUNGAI + 0.9) continue;
      b.at(x, z, rot, () => {
        b.box(M.concrete, l / n + 0.05, 0.6, w, 0, -0.6, 0);
        if (rel) return;
        for (const t of [-1, 1]) if (tepi(t) < SUNGAI + 0.5 && !lintas.di(x - uz * t * w / 2, z + ux * t * w / 2).some((o) => o.w !== s.w && jarakRuas(o, x - uz * t * w / 2, z + ux * t * w / 2) < o.r)) {
          if (s.w >= 5.5) { const z = t * (w / 2 - 0.15), p = l / n; b.box(M.brickWhite, p + 0.05, 1.05, 0.3, 0, 0, z); b.box(M.black, p + 0.05, 0.14, 0.42, 0, 1.05, z); b.box(M.black, 0.45, 0.65, 0.34, 0, 0.2, z); continue; } // jembatan jalan utama: tembok putih berlis hitam
          b.box(M.concrete, 0.3, 1.1, 0.3, 0, 0, t * (w / 2 - 0.15)); for (const y of [0.5, 0.95]) b.box(M.iron, l / n + 0.05, 0.09, 0.09, 0, y, t * (w / 2 - 0.15));
        }
      }, tinggi(x, z));
    }
  };
  for (const [w, q] of P.jalan) for (const s of ruas([q], 0)) lantai({ ...s, w }, w < 2.5 ? 2.6 : lebarJalan(w));
  for (const q of P.rel) {
    const t = pasang(q);
    for (const s of ruas([q], 0)) lantai(s, 3, true);
    pita(b, M.gravel, t, 3, 0.14);
    for (const s of ruas([q], 0)) {
      const l = Math.hypot(s.bx - s.ax, s.bz - s.az), rot = Math.atan2(-(s.bz - s.az), s.bx - s.ax);
      const n = Math.ceil(l / 4), u = l / n, di = (d) => tinggi(s.ax + ((s.bx - s.ax) * d) / l, s.az + ((s.bz - s.az) * d) / l);
      for (let i = 0; i < n; i++) { // rel per 4 m, dimiringkan mengikuti tanjakan
        const y0 = di(i * u), y1 = di((i + 1) * u), m = (i + 0.5) / n;
        b.at(s.ax + (s.bx - s.ax) * m, s.az + (s.bz - s.az) * m, rot, () => {
          for (const o of [-0.55, 0.55]) b.box(M.iron, u + 0.06, 0.12, 0.09, 0, 0.21, o, 0, 0, Math.atan2(y1 - y0, u));
          for (let x = -u / 2 + 0.5; x < u / 2; x += 1) b.box(M.woodDark, 0.24, 0.07, 1.9, x, 0.14 + ((y1 - y0) * x) / u, 0);
        }, (y0 + y1) / 2);
      }
    }
  }

  jembatanAtas(b);
  ruasMasjid(b, DEK);
  P.bangunan.forEach((d, i) => bangunan(scene, b, d, i));
  kotaTua(b, P.jalan);

  const diPelataran = (x, z) => Object.values(PELATARAN).some((q) => q.reduce((d, [ax, az], i) => { const [cx, cz] = q[(i + 1) % q.length]; return (cz > z) !== (az > z) && x < ((ax - cx) * (z - cz)) / (az - cz) + cx ? !d : d; }, false));
  P.pohon.forEach(([x, z, palem], i) => diPelataran(x, z) || diRuas(x, z) || diKotaTua(x, z) || b.kena(x, z, 0.8) || b.at(0, 0, 0, () => (palem ? palm : tree)(b, x, z, 0.85 + ((i * 7) % 10) / 14, true), tinggi(x, z) - 0.1));
  // Lampu jalan di jalan utama
  let sisa = 0, sisiLampu = 1;
  for (const [w, q] of P.jalan) if (w >= 7) for (const s of ruas([q], 0)) {
    const l = Math.hypot(s.bx - s.ax, s.bz - s.az), ux = (s.bx - s.ax) / l, uz = (s.bz - s.az) / l;
    for (let d = sisa; d < l; d += 34) {
      const x = s.ax + ux * d - uz * sisiLampu * (w / 2 + 0.7), z = s.az + uz * d + ux * sisiLampu * (w / 2 + 0.7); sisiLampu *= -1;
      if (jarakSungai(x, z) > 6 && !b.kena(x, z, 0.5) && !lintas.di(x, z).some((o) => jarakRuas(o, x, z) < (o.jalan ? o.w / 2 : 2) + 0.2)) b.at(0, 0, 0, () => lamp(b, x, z), tinggi(x, z));
    }
    sisa = (((sisa - l) % 34) + 34) % 34;
  }
  bukit(scene, sentuh);
  semak(scene, b, sentuh, (x, z) => diPelataran(x, z) || diRuas(x, z) || diKotaTua(x, z));
}

// Jembatan rel dan jalan: gelagar baja di atas pilar beton, pagar kisi, gapura kuning di ujung stasiun.
function jembatanAtas(b) {
  const [j, r] = [0, 1].map((k) => DEK.find((d) => d.jenis === k));
  for (const d of [j, r]) {
    const rot = Math.atan2(-(d.bz - d.az), d.bx - d.ax), L = d.l + 2;
    b.at((d.ax + d.bx) / 2, (d.az + d.bz) / 2, rot, () => {
      b.box(d.rel ? M.gravel : M.road, L, 0.2, d.w, 0, -0.15, 0); b.box(M.grey, L, 0.25, d.w + 0.3, 0, -0.4, 0);
      for (const t of [-1, 1]) {
        const z = t * (d.w / 2 - 0.1);
        b.box(M.grey, L, 1, 0.25, 0, -1.4, t * (d.w / 2 - 0.5));
        for (const y of [0.55, 1.05]) b.box(M.iron, L, 0.07, 0.07, 0, y, z);
        for (let x = -L / 2; x < L / 2; x += 2) { b.box(M.iron, 0.09, 1.1, 0.09, x, 0, z); b.box(M.iron, 2.1, 0.05, 0.05, x + 1, 0.55, z, 0, 0, (x / 2) % 2 | 0 ? 0.45 : -0.45); }
      }
      if (!d.rel) return;
      for (const o of [-0.55, 0.55]) b.box(M.iron, L, 0.12, 0.09, 0, 0.15, o);
      for (let x = -L / 2 + 0.5; x < L / 2; x += 1) b.box(M.woodDark, 0.24, 0.07, 1.9, x, 0.08, 0);
    }, d.y);
  }
  // Pilar dan kepala jembatan menopang kedua dek sekaligus
  const mx = (d, e, t) => [(d.ax + e.ax) / 2 + ((d.bx + e.bx - d.ax - e.ax) / 2) * t, (d.az + e.az) / 2 + ((d.bz + e.bz - d.az - e.az) / 2) * t], rot = Math.atan2(-(j.bz - j.az), j.bx - j.ax);
  const tiang = (x, z, p, mat) => b.at(x, z, rot, () => { const h = mat === M.stone ? 9 : j.y - 1.4 - tinggi(x, z) + 1.5; b.box(mat, p, h, 9.6, 0, j.y - 1.4 - h, 0); if (mat === M.concrete) b.solid(p, 9.6, 0, 0); });
  let akhir = 0;
  for (let t = 0.14; t < 0.9; t += 0.02) {
    const [x, z] = mx(j, r, t), ux = Math.sin(rot), uz = Math.cos(rot);
    if ((t - akhir) * j.l < 13 || [-4.8, 0, 4.8].some((o) => jarakSungai(x + ux * o, z + uz * o) < SUNGAI + 1.3 || diJalan(x + ux * o, z + uz * o, 0.8))) continue;
    tiang(x, z, 1.5, M.concrete); akhir = t;
  }
  for (const t of [0, 1]) tiang(...mx(j, r, t), 2, M.stone);
  const [ux, uz] = [(j.bx - j.ax) / j.l, (j.bz - j.az) / j.l];
  b.at(j.bx + ux * 1.5, j.bz + uz * 1.5, rot + Math.PI / 2, () => { // gapura
    for (const t of [-1, 1]) b.box(M.kuning, 0.22, 3.4, 0.22, t * 2.6, -0.2, 0);
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) * Math.PI) / 8; b.box(M.kuning, 1.08, 0.2, 0.22, Math.cos(a) * 2.6, 3.1 + Math.sin(a) * 1.6, 0, 0, 0, Math.atan2(Math.cos(a) * 1.6, -Math.sin(a) * 2.6)); }
  }, j.y);
  // Tembok penahan dan balok pembatas di tepi jalan atas, di samping jalan yang turun
  for (const [ax, az, cx, cz] of [[-127, -45, -110, 2], [-110, 2, -105, 14]]) {
    const l = Math.hypot(cx - ax, cz - az), vx = (cx - ax) / l, vz = (cz - az) / l, n = Math.ceil(l / 3);
    for (let i = 0; i < n; i++) {
      const s = ((i + 0.5) * l) / n, x = ax + vx * s + vz * 3.4, z = az + vz * s - vx * 3.4, y = tinggi(x + vz * 1.1, z - vx * 1.1);
      b.at(x, z, Math.atan2(-vz, vx), () => { b.box(M.stone, l / n + 0.05, Math.max(0.3, j.y - y + 0.7), 1.4, 0, Math.min(y - 0.6, j.y - 0.2), 0); b.box(M.white, 1.7, 0.55, 0.4, 0, j.y + 0.05, 0); b.solid(l / n + 0.1, 1.4, 0, 0); });
    }
  }
}

const KAMPUNG = [M.white, M.tosca, M.cream, M.white, M.railCar, M.yellow, M.hijauPudar, M.pasir];
const BARAK = [M.white, M.ungu, M.cream, M.hijauPudar, M.white, M.dadu, M.biruPucat, M.yellow, M.pasir];
const DINDING = [M.white, M.cream, M.white, M.lila, M.pasir, M.grey];
// Perbandingan warna atap mengikuti citra satelit: seng marun dan berkarat paling banyak, lalu seng kelabu dan merah terang.
const ATAP = [M.roofKarat, M.roofZinc, M.roofKarat, M.roofAbu, M.roofZinc, M.roofMerah, M.roofKarat, M.roofRed, M.roofAbu, M.roofBrown];
function atapBarak(b, atap, wall, w, d, h, angin) { // pelana landai; barak Tangsi Baru punya lubang angin di bubungan
  b.at(0, 0, w > d ? Math.PI / 2 : 0, () => {
    const [p, r] = w > d ? [d, w] : [w, d], t = Math.min(2.6, p * 0.19);
    b.gable(atap, p, r, t, h, 0.5); for (const s of [-1, 1]) b.poly(wall, [[-p / 2 * s, h, s * r / 2], [p / 2 * s, h, s * r / 2], [0, h + t, s * r / 2]]);
    if (!angin || p < 7) return;
    b.box(M.woodDark, 2, 0.9, r * 0.55, 0, h + t - 0.45, 0); b.gable(atap, 2, r * 0.55, 0.5, h + t + 0.45, 0.6);
  });
}
function balkon(b, a, c, l, i) { // lantai atas ruko: teras berpagar kayu
  const nx = -(c[1] - a[1]) / l, nz = (c[0] - a[0]) / l, o = 1.1, y = 3.62;
  b.segi(M.concrete, [[a[0] + nx * o, y, a[1] + nz * o], [c[0] + nx * o, y, c[1] + nz * o], [c[0], y, c[1]], [a[0], y, a[1]]], [0, 1, 0], [[0, 0], [l, 0], [l, o], [0, o]]);
  b.bidang(i % 2 ? M.concrete : M.white, a, c, 0, l, 3.3, 3.75, o);
  const kayu = [M.woodDark, M.maroon, M.wood][i % 3]; b.bidang(kayu, a, c, 0, l, 4.5, 4.62, o);
  for (let s = 0.1; s < l; s += 0.32) b.bidang(kayu, a, c, s, s + 0.13, 3.75, 4.5, o);
  for (let s = 0; s < l; s += 3.2) b.bidang(kayu, a, c, s, s + 0.16, 3.75, 6.7, o);
  b.teritis(i % 2 ? M.roofKarat : M.roofZinc, a, c, 6.95, 1.6);
}
const MUKA_KHUSUS = [79, 92]; // Rumah Pek Sin Kek dan Roemah Komidi: mukanya dibuat di wisata.js
function bangunan(scene, b, [jenis, titik, kotak, nama], i) {
  const q = pasang(titik), n = q.length, h = { 0: 3.6 + (i % 5) * 0.16, 1: 6.6 + (i % 4) * 0.3, 2: 13, 3: 4.4, 5: 3.1 + (i % 4) * 0.14, 12: 3.5, 7: 4.4, 8: 3, 14: 2.8, 15: 3.1, 17: 4.2, 18: 6.8 }[jenis];
  if (jenis === 13) return rukoGonjong(b, q, kotak);
  if (jenis === 16) return tribun(b, q, kotak);
  const barak = jenis === 14 || jenis === 15, tingkat = jenis === 1 || jenis === 18;
  if (jenis === 6 || jenis === 10 || jenis === 11) return bangunanRuas(b, jenis, q);
  const wall = jenis === 3 ? M.white : jenis === 2 ? M.rust : nama ? M.white : jenis === 12 ? M.brickWhite : jenis === 5 ? KAMPUNG[(i * 5) % 8] : barak ? BARAK[(i * 5) % 9] : jenis > 16 ? M.white : jenis > 6 ? M.cream : DINDING[(i * 7) % 6], atap = jenis === 12 ? M.roofRed : jenis === 17 ? M.roofHitam : barak ? (i % 5 ? M.roofKarat : M.roofAbu) : jenis === 18 ? M.roofBrown : jenis === 8 || jenis === 5 && i % 4 ? M.roofZinc : jenis === 3 || jenis === 2 ? M.roofZinc : nama ? M.roofRed : ATAP[(i * 3) % 10];
  if (jenis === 9) return; // digambar di kawasan.js
  const pintuMat = jenis === 12 ? M.blue : jenis === 3 || nama || jenis === 18 ? M.maroon : [M.maroon, M.wood, M.blue, M.woodDark][i % 4];
  b.poligon(q);
  let depan = 0, dekat = 1e9;
  for (let k = 0; k < n; k++) {
    const [ax, az] = q[k], [bx, bz] = q[(k + 1) % n], l = Math.hypot(bx - ax, bz - az); if (l < 2.4) continue;
    const mx = (ax + bx) / 2 - ((bz - az) / l) * 3, mz = (az + bz) / 2 + ((bx - ax) / l) * 3;
    const j = lintas.di(mx, mz).reduce((m, s) => (s.jalan ? Math.min(m, jarakRuas(s, mx, mz)) : m), 60 - l * 0.1) - (jenis === 5 ? 200 * Math.max(0, (-(bz - az) * 0.96 - (bx - ax) * 0.28) / l) * Math.min(1, l / 6) : 0); if (j < dekat) { dekat = j; depan = k; }
  }
  // Lantai rata di atas tanah miring: pondasi batu di sisi bawah, anak tangga di depan pintu.
  const hs = q.flatMap(([x, z], k) => { const [u, v] = q[(k + 1) % n]; return [tinggi(x, z), tinggi((x + u) / 2, (z + v) / 2)]; }), rendah = Math.min(...hs), atas = Math.max(...hs);
  if (!kotak && jenis === 0 && atas - rendah > 4) return miring(b, q, wall, atap, h, i);
  const lantai = Math.max(hs[depan * 2 + 1] + 0.08, rendah + (atas - rendah) * 0.8); b.naik = lantai;
  for (let k = 0; k < n; k++) {
    const a = q[k], c = q[(k + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l < 0.05) continue;
    if (lantai - rendah > 0.05) b.bidang(i % 3 ? M.tembokTua : M.stone, a, c, 0, l, rendah - lantai - 0.5, 0.02, 0.06);
    b.bidang(wall, a, c, 0, l, 0, h, 0);
    if (jenis === 2) { for (let x = 3; x < l - 3; x += 6) b.bidang(M.glass, a, c, x, x + 3, 8.5, 10.5, 0.06); continue; }
    b.bidang(i % 3 && !nama ? M.grey : M.plinth, a, c, 0, l, 0, i % 3 ? 0.3 : 0.5, 0.05);
    const m = Math.floor((l - 0.6) / 2.9); if (m < 1) continue;
    for (let s = 0; s < m; s++) {
      const x = (l * (s + 0.5)) / m, toko = (jenis === 1 || jenis === 5) && k === depan, pintu = k === depan && s === m >> 1;
      if (toko && s === m >> 1) tangga(b, a, c, l, x, lantai);
      if (toko) { const u = Math.min(l / m - 0.5, 2.6) / 2; b.bidang(pintuMat, a, c, x - u, x + u, 0.05, 2.7, 0.07); b.bidang(M.black, a, c, x - 0.03, x + 0.03, 0.05, 2.7, 0.09); }
      else if (pintu) { b.bidang(M.white, a, c, x - 0.68, x + 0.68, 0, 2.5, 0.06); b.bidang(pintuMat, a, c, x - 0.55, x + 0.55, 0, 2.38, 0.09); if (!MUKA_KHUSUS.includes(i)) tangga(b, a, c, l, x, lantai); }
      else jendela(b, a, c, x, 1.05, 1.5, (i + k) % 3 ? null : pintuMat);
      if (tingkat) jendela(b, a, c, x, 4.3, 1.5, jenis === 18 ? M.maroon : i % 3 ? M.wood : null);
    }
    if (tingkat) b.bidang(M.grey, a, c, 0, l, 3.4, 3.6, 0.08);
    if (jenis === 1 && k === depan && i % 4) balkon(b, a, c, l, i);
    if (jenis === 12) { for (let s = 0; s < l; s += l / Math.max(1, Math.round(l / 3.5))) b.bidang(M.jingga, a, c, s, s + 0.35, 0, h, 0.12); b.bidang(M.maroon, a, c, 0, l, h - 0.5, h, 0.3); b.bidang(M.maroon, a, c, 0, l, -0.35, 0.05, 0.3); }
    if ((jenis === 1 || jenis === 5) && k === depan) b.teritis(i % 2 ? M.roofKarat : M.roofZinc, a, c, Math.min(3.35, h - 0.1), jenis === 1 ? 2.1 : 1.5);
    if (barak || jenis === 0 && k === depan && l > 5) b.teritis(atap, a, c, Math.min(h - 0.05, 2.95), k === depan ? 1.9 : 0.6);
  }
  if (kotak) {
    const [x, z, w, d, a] = kotak, over = jenis === 1 ? 0.3 : jenis === 2 ? 0.8 : 0.6, t = Math.min(w, d);
    if (jenis === 7) b.at(x, z, -a + (w > d ? 0 : Math.PI / 2), () => atapGonjong(b, Math.max(w, d), t, h), lantai);
    else b.at(x, z, -a, () => (barak ? atapBarak(b, atap, wall, w, d, h, jenis === 15) : jenis === 3 || jenis === 5 ? b.at(0, 0, w > d ? Math.PI / 2 : 0, () => { const [p, r] = w > d ? [d, w] : [w, d]; b.gable(atap, p, r, p * 0.3, h, over); for (const s of [-1, 1]) b.poly(wall, [[-p / 2 * s, h, s * r / 2], [p / 2 * s, h, s * r / 2], [0, h + p * 0.3, s * r / 2]]); })
      : b.hip(atap, w, d, Math.min(t * (jenis === 1 ? 0.2 : 0.32), 4.5), h, over)), lantai);
  } else b.datar(atap, q, h);
  b.naik = 0;
  if (nama) {
    const [teks, x, z, r, w] = nama, s = sign(teks, { w, h: Math.max(0.45, w / 12) });
    s.position.set(x + Math.sin(r) * 0.14, 3, z + Math.cos(r) * 0.14); s.position.y += lantai; s.rotation.y = r; scene.add(s);
  }
}
// Bangunan panjang berliku di lereng: dinding dan atapnya ikut menurun, bukan bertumpu di pondasi setinggi rumah.
function miring(b, q, wall, atap, h, i) {
  const y = q.map(([x, z]) => tinggi(x, z) + 0.3), n = q.length;
  for (let k = 0; k < n; k++) {
    const a = q[k], c = q[(k + 1) % n], ya = y[k], yc = y[(k + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l < 0.05) continue;
    b.naik = 0;
    b.segi(wall, [[a[0], ya - 2.5, a[1]], [c[0], yc - 2.5, c[1]], [c[0], yc + h, c[1]], [a[0], ya + h, a[1]]], [-(c[1] - a[1]) / l, 0, (c[0] - a[0]) / l], [[0, 0], [l, 0], [l, h], [0, h]]);
    const m = Math.floor((l - 0.6) / 3.2);
    for (let s = 0; s < m; s++) { const x = (l * (s + 0.5)) / m; b.naik = ya + ((yc - ya) * x) / l; jendela(b, a, c, x, 1.05, 1.5, i % 2 ? M.wood : null); }
  }
  b.naik = 0;
  const v = q.map(([x, z]) => new THREE.Vector2(x, -z)), balik = THREE.ShapeUtils.isClockWise(v), id = q.map((_, k) => k); if (balik) { v.reverse(); id.reverse(); }
  for (const t of THREE.ShapeUtils.triangulateShape(v, [])) b.segi(atap, t.map((k) => [q[id[k]][0], y[id[k]] + h, q[id[k]][1]]), [0, 1, 0], t.map((k) => [v[k].x, v[k].y]));
}
function tangga(b, a, c, l, x, lantai) {
  const ux = (c[0] - a[0]) / l, uz = (c[1] - a[1]) / l, px = a[0] + ux * x, pz = a[1] + uz * x, beda = lantai - tinggi(px - uz * 0.8, pz + ux * 0.8);
  if (beda < 0.25) return;
  let n = Math.min(14, Math.ceil(beda / 0.19));
  while (n && diJalan(px - uz * n * 0.3, pz + ux * n * 0.3, 0.1)) n--; // jangan menjorok ke jalan
  b.at(px, pz, Math.atan2(-uz, ux), () => { for (let i = 0; i < n; i++) { const t = beda * (1 - i / n); b.box(M.concrete, 1.7, t + 0.6, 0.3, 0, -beda - 0.6, 0.15 + i * 0.3); } }, lantai);
}
function jendela(b, a, c, x, y, h, daun) {
  b.bidang(M.white, a, c, x - 0.67, x + 0.67, y - 0.12, y + h + 0.12, 0.05); b.bidang(daun || M.glass, a, c, x - 0.55, x + 0.55, y, y + h, 0.08);
  b.bidang(daun ? M.black : M.white, a, c, x - 0.03, x + 0.03, y, y + h, 0.1);
}

function bukit(scene, sentuh) {
  // Hutan di lereng, dibagi per petak supaya yang di belakang kamera tidak digambar.
  const crown = new THREE.IcosahedronGeometry(1, 1), p = crown.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 0.9 + 0.2 * Math.sin(p.getX(i) * 5 + p.getY(i) * 7 + p.getZ(i) * 3); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }
  crown.deleteAttribute('normal'); crown.deleteAttribute('uv');
  const halus = mergeVertices(crown); halus.computeVertexNormals();
  const petak = new Map(), o = new THREE.Object3D(), warna = new THREE.Color(), jumlah = sentuh ? 6000 : 13000;
  for (let i = 0, coba = 0; i < jumlah && coba < 90000; coba++) {
    const x = -620 + rnd() * 1360, z = -700 + rnd() * 1500, h = tinggi(x, z);
    if (boleh(x, z)) continue;
    const s = 3.5 + rnd() * 5.5, k = `${Math.floor(x / 340)},${Math.floor(z / 340)}`; if (!petak.has(k)) petak.set(k, []);
    o.position.set(x, h + s * 0.35, z); o.scale.set(s, s * (0.75 + rnd() * 0.5), s); o.rotation.y = rnd() * 6; o.updateMatrix(); petak.get(k).push(o.matrix.clone()); i++;
  }
  for (const list of petak.values()) {
    const inst = new THREE.InstancedMesh(halus, M.forest, list.length);
    list.forEach((mx, i) => { inst.setMatrixAt(i, mx); inst.setColorAt(i, warna.setHSL(0.22 + rnd() * 0.09, 0.3 + rnd() * 0.2, 0.55 + rnd() * 0.3)); });
    inst.computeBoundingSphere(); scene.add(inst);
  }
}

export function tree(b, x, z, s = 1, block = false) {
  b.cyl(M.trunk, 0.2 * s, 0.38 * s, 4 * s, x, 0, z, 6);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.26, r = i ? 1.7 * s : 0, g = new THREE.IcosahedronGeometry((1.9 + rnd() * 0.6) * s, 1), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3();
    for (let k = 0; k < p.count; k++) {
      v.fromBufferAttribute(p, k).normalize(); n.setXYZ(k, v.x, v.y, v.z); // normal dari pusat supaya tajuknya bulat
      const q = 1 + 0.14 * Math.sin(p.getX(k) * 4 / s + i) * Math.cos(p.getY(k) * 5 / s); p.setXYZ(k, p.getX(k) * q, p.getY(k) * q * 0.8, p.getZ(k) * q);
    }
    for (let k = 0, u = g.attributes.uv; k < u.count; k++) u.setXY(k, u.getX(k) * 9, u.getY(k) * 5);
    b.add(i % 2 ? M.leaf : M.leafDark, g, x + Math.cos(a) * r, (i ? 4.6 : 6) * s + rnd() * 0.5, z + Math.sin(a) * r);
  }
  if (block) b.round(0.5 * s, x, z);
}

export function palm(b, x, z, s = 1) {
  const h = (7 + rnd() * 3) * s;
  b.cyl(M.trunk, 0.14, 0.26, h, x, 0, z, 7); b.round(0.4, x, z);
  for (let i = 0; i < 9; i++) b.at(x, z, (i / 9) * Math.PI * 2, () => {
    b.poly(M.palm, [[-0.12, h, 0], [0.12, h, 0], [0.5, h + 0.7, 1.7], [-0.5, h + 0.7, 1.7]]);
    b.poly(M.palm, [[-0.5, h + 0.7, 1.7], [0.5, h + 0.7, 1.7], [0.05, h - 0.9, 3.9], [-0.05, h - 0.9, 3.9]]);
  });
}

function semak(scene, b, sentuh, larang) {
  // Kota ini rimbun: perdu dan pohon kecil di pekarangan kosong. Tanpa penghalang jalan.
  const crown = new THREE.IcosahedronGeometry(1, 1); crown.deleteAttribute('normal'); crown.deleteAttribute('uv');
  const halus = mergeVertices(crown); halus.computeVertexNormals();
  const daun = [], batang = [], o = new THREE.Object3D(), warna = new THREE.Color(), n = sentuh ? 700 : 1500;
  for (let coba = 0; coba < 14000 && daun.length < n; coba++) {
    const x = -345 + rnd() * 800, z = -425 + rnd() * 970, s = 0.6 + rnd() * rnd() * 2.6, r = s * 0.95;
    if (!boleh(x, z) || larang(x, z) || jarakSungai(x, z) < 5.6 + r || diJalan(x, z, r + 0.5) || b.kena(x, z, r + 0.4) || POINTS.some((p) => Math.hypot(p.x - x, p.z - z) < 9 + r)) continue;
    const t = s > 1.5 ? 1.6 + rnd() * 2 : 0, h = tinggi(x, z);
    if (t) { o.position.set(x, h + t / 2, z); o.scale.set(0.16, t + 0.6, 0.16); o.rotation.set(0, 0, 0); o.updateMatrix(); batang.push(o.matrix.clone()); }
    for (let k = t ? 3 : 2; k--;) { o.position.set(x + (rnd() - 0.5) * s, h + t + s * (0.45 + rnd() * 0.4), z + (rnd() - 0.5) * s); o.scale.set(s * 0.75, s * (0.55 + rnd() * 0.25), s * 0.75); o.rotation.y = rnd() * 6; o.updateMatrix(); daun.push(o.matrix.clone()); }
  }
  for (const [geo, mat, list] of [[halus, M.forest, daun], [new THREE.CylinderGeometry(1, 1.4, 1, 5), M.trunk, batang]]) {
    const inst = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((mx, i) => { inst.setMatrixAt(i, mx); if (mat === M.forest) inst.setColorAt(i, warna.setHSL(0.21 + rnd() * 0.1, 0.32 + rnd() * 0.24, 0.55 + rnd() * 0.32)); });
    inst.computeBoundingSphere(); scene.add(inst);
  }
}

function lamp(b, x, z) { // tiang tinggi berlengan lengkung
  b.cyl(M.nickel, 0.06, 0.1, 6.4, x, 0, z, 8); b.box(M.nickel, 0.8, 0.07, 0.07, x + 0.35, 6.55, z, 0, 0, 0.4); b.box(M.nickel, 0.9, 0.07, 0.07, x + 1.1, 6.72, z); b.box(M.grey, 0.6, 0.12, 0.26, x + 1.7, 6.66, z);
  b.round(0.2, x, z);
}

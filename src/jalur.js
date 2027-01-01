// Jaringan jalur kendaraan dari data jalan OpenStreetMap: simpul, ruas, lajur kiri, dan belokan di persimpangan.
import P from './peta-data.js';

export const JARAK_TITIK = 1.5; // jarak antartitik lajur, meter
const kunci = (x, z) => `${x.toFixed(1)},${z.toFixed(1)}`;

// Jalan selebar >= lebarMin dipotong di setiap persimpangan dan di batas kota.
export function buatJaringan(batas, lebarMin = 5) {
  // Ruas di depan Masjid Agung digambar sendiri oleh ruas.js, jadi sambungannya ditulis di sini.
  const jalan = [...P.jalan.map(([w, q], no) => ({ w, no, q })), { w: 6.4, no: 39, q: [29.5, 431.1, 25, 418, 18.4, 394.6] }].filter((j) => j.w >= lebarMin), pakai = new Map(), simpul = new Map(), ruas = [];
  const di = (x, z) => x > batas.x0 + 6 && x < batas.x1 - 6 && z > batas.z0 + 6 && z < batas.z1 - 6;
  for (const { q } of jalan) for (let i = 0; i < q.length; i += 2) { const k = kunci(q[i], q[i + 1]); pakai.set(k, (pakai.get(k) || 0) + 1); }
  const simpan = (w, no, pts) => {
    let l = 0; for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (pts.length < 2 || l < 1) return;
    const r = { w, no, pts, l, a: kunci(...pts[0]), b: kunci(...pts.at(-1)) }, n = ruas.push(r) - 1;
    for (const [s, arah] of [[r.a, 1], [r.b, -1]]) { if (!simpul.has(s)) simpul.set(s, []); simpul.get(s).push([n, arah]); }
  };
  for (const { w, no, q } of jalan) {
    let pts = [];
    for (let i = 0; i < q.length; i += 2) {
      const p = [q[i], q[i + 1]];
      if (!di(...p)) { simpan(w, no, pts); pts = []; continue; }
      pts.push(p);
      if (pts.length > 1 && pakai.get(kunci(...p)) > 1) { simpan(w, no, pts); pts = [p]; }
    }
    simpan(w, no, pts);
  }
  // Potongan yang terpisah dari jaringan utama tidak dipakai: kendaraan di sana hanya akan berputar-putar.
  const grup = new Map();
  for (const s of simpul.keys()) if (!grup.has(s)) {
    const antre = [s]; grup.set(s, s);
    while (antre.length) for (const [n] of simpul.get(antre.pop())) for (const t of [ruas[n].a, ruas[n].b]) if (!grup.has(t)) { grup.set(t, s); antre.push(t); }
  }
  const panjang = {}; for (const r of ruas) panjang[grup.get(r.a)] = (panjang[grup.get(r.a)] || 0) + r.l;
  ruas.forEach((r) => { r.pakai = panjang[grup.get(r.a)] > 400; });
  return { ruas, simpul };
}

// Aturan lalu lintas, sama dengan `oneway` di OpenStreetMap: Jl. Yos Sudarso (jalan nomor 1) satu arah ke selatan, Jl. A. Yani (2) ke utara,
// dan penghubungnya di dekat pasar (3) dari Yos Sudarso ke A. Yani. Dari utara wajib belok kiri ke arah gereja.
export const SATU_ARAH = { 1: 1, 2: 1, 3: 1 };
const WAJIB = { '85|1': [1] }; // `nomor jalan|arah` -> jalan yang boleh dimasuki di simpang itu
const SIMPANG_YANI = kunci(-44.2, -27.1);
// Dari ruas [dari, a], bolehkah masuk ke ruas n searah `arah`?
function bolehJalan(J, [dari, a], n, arah) {
  const ke = J.ruas[n].no, r = J.ruas[dari];
  if (SATU_ARAH[ke] && SATU_ARAH[ke] !== arah) return false;
  const wajib = WAJIB[`${r.no}|${a}`];
  return !wajib || (a > 0 ? r.b : r.a) !== SIMPANG_YANI || wajib.includes(ke);
}

// Lajur kiri sebuah ruas searah `arah`, digeser `tepi` meter lagi ke kiri. Ujungnya dipangkas untuk belokan.
// `kena(x, z)` bila ada: titik yang terhalang benda diam digeser halus ke tengah jalan; r.buntu mencatat lajur yang tetap terhalang.
export function lajur(r, arah, tepi = 0, kena = null) {
  const nama = `${arah}|${tepi}`; r.lajur ??= {}; if (r.lajur[nama]) return r.lajur[nama];
  const q = arah > 0 ? r.pts : [...r.pts].reverse(), geser = r.w / 4 + tepi, kiri = [];
  for (let i = 1; i < q.length; i++) { const dx = q[i][0] - q[i - 1][0], dz = q[i][1] - q[i - 1][1], l = Math.hypot(dx, dz) || 1; kiri.push([dz / l, -dx / l]); }
  const p = q.map(([x, z], i) => {
    const a = kiri[Math.max(0, i - 1)], b = kiri[Math.min(kiri.length - 1, i)], nx = a[0] + b[0], nz = a[1] + b[1], l = Math.hypot(nx, nz) || 1, m = geser / Math.max(0.6, (nx * b[0] + nz * b[1]) / l);
    return [x + (nx / l) * m, z + (nz / l) * m];
  });
  const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const L = s.at(-1), pangkas = Math.min(5, L * 0.3), n = Math.max(1, Math.round((L - pangkas * 2) / JARAK_TITIK)), o = [];
  for (let k = 0, i = 1; k <= n; k++) {
    const t = pangkas + ((L - pangkas * 2) * k) / n; while (i < p.length - 1 && s[i] < t) i++;
    const f = (t - s[i - 1]) / (s[i] - s[i - 1] || 1); o.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]);
  }
  if (kena) {
    const kanan = o.map((q, i) => { const [a, b] = [o[Math.max(0, i - 1)], o[Math.min(o.length - 1, i + 1)]], dx = b[0] - a[0], dz = b[1] - a[1], m = Math.hypot(dx, dz) || 1; return [-dz / m, dx / m]; });
    const geser = o.map((q, i) => { for (let g = 0; g <= r.w * 0.6; g += 0.2) if (!kena(q[0] + kanan[i][0] * g, q[1] + kanan[i][1] * g)) return g; (r.buntu ??= {})[arah] = true; return 0; });
    o.forEach((q, i) => { let g = 0; for (let k = -8; k <= 8; k++) g = Math.max(g, (geser[i + k] || 0) * (1 - Math.max(0, Math.abs(k) - 1) / 8)); q[0] += kanan[i][0] * g; q[1] += kanan[i][1] * g; });
  }
  return (r.lajur[nama] = o);
}

const arahUjung = (q, akhir) => { const [a, b] = akhir ? [q.at(-2), q.at(-1)] : [q[0], q[1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
// Ruas berikutnya di ujung [n, arah]. Berbalik arah hanya di jalan buntu.
export function lanjut(J, [n, arah], acak = Math.random) {
  const r = J.ruas[n], u = arahUjung(lajur(r, arah), true);
  const pilihan = J.simpul.get(arah > 0 ? r.b : r.a).filter(([m, a]) => m !== n && bolehJalan(J, [n, arah], m, a)).map(([m, a]) => { const v = arahUjung(lajur(J.ruas[m], a), false); return [m, a, Math.max(0, u[0] * v[0] + u[1] * v[1] + 0.6) * J.ruas[m].w]; }).filter((p) => p[2] > 0);
  if (!pilihan.length) return [n, -arah];
  let t = acak() * pilihan.reduce((a, p) => a + p[2], 0);
  for (const p of pilihan) if ((t -= p[2]) <= 0) return [p[0], p[1]];
  return [pilihan[0][0], pilihan[0][1]];
}
// Lengkung halus dari ujung lajur a ke pangkal lajur b.
export function belokan(a, b) {
  const p = a.at(-1), q = b[0], u = arahUjung(a, true), v = arahUjung(b, false), d = Math.hypot(q[0] - p[0], q[1] - p[1]), balik = u[0] * v[0] + u[1] * v[1] < -0.8, k = balik ? 4 : d * 0.4;
  const n = Math.max(2, Math.ceil((balik ? 9 : d) / JARAK_TITIK)), o = [];
  for (let i = 1; i < n; i++) { const t = i / n, s = 1 - t; o.push([0, 1].map((c) => s * s * s * p[c] + 3 * s * s * t * (p[c] + u[c] * k) + 3 * s * t * t * (q[c] - v[c] * k) + t * t * t * q[c])); }
  return o;
}

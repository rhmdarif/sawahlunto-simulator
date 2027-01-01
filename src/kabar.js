// Memeriksa dan menghaluskan kabar posisi dari pemain lain. Tanpa DOM, supaya bisa diuji.
import { KENDARAAN } from './kendaraan.js';

export const sudut = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const angka = (v, a, b) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : 0);
const layar = (v) => (typeof v === 'string' && /^[0-9a-f]{16}$/.test(v) ? v : null);

// Kabar pemain lain menjadi keadaan yang aman dipakai, atau null bila ia belum masuk kota.
export function baca(p, batas) {
  if (!p || typeof p.x !== 'number' || typeof p.z !== 'number' || !Number.isFinite(p.x + p.z)) return null;
  return {
    x: angka(p.x, batas.x0, batas.x1), y: angka(p.y, -50, 500), z: angka(p.z, batas.z0, batas.z1), yaw: sudut(angka(p.a, -1e4, 1e4)), laju: angka(p.v, -20, 20),
    jenis: typeof p.k === 'string' && Object.hasOwn(KENDARAAN, p.k) ? p.k : null, setir: angka(p.s, -1, 1), miring: angka(p.g, -1, 1), tanjak: angka(p.t, -1, 1),
    salam: angka(p.h, 0, 1e9), mode: p.m === 'jeda' || p.m === 'kereta' || p.m === 'baca' ? p.m : 'jalan',
    i: layar(p.i), b: layar(p.b), // layar pemain ini, dan layar pengemudi yang diboncengi
  };
}
// Keadaan pada waktu t di antara kabar-kabar yang sudah datang. riwayat = [[waktu, keadaan], ...] urut waktu.
export function diAntara(riwayat, t) {
  while (riwayat.length > 2 && riwayat[1][0] <= t) riwayat.shift();
  const [[ta, a], [tb, b] = [ta, a]] = riwayat, f = tb > ta ? Math.min(1, Math.max(0, (t - ta) / (tb - ta))) : 1;
  if (Math.hypot(b.x - a.x, b.z - a.z) > 12) return f < 1 ? a : b; // pindah lewat peta, jangan meluncur menembus kota
  const c = (k) => a[k] + (b[k] - a[k]) * f;
  return { ...(f < 1 ? a : b), x: c('x'), y: c('y'), z: c('z'), yaw: a.yaw + sudut(b.yaw - a.yaw) * f, laju: c('laju'), setir: c('setir'), miring: c('miring'), tanjak: c('tanjak') };
}

// Menggambar warga dan kendaraan ramai-ramai: satu InstancedMesh per bagian tubuh atau jenis kendaraan, jadi puluhan orang hanya belasan draw call.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { KENDARAAN, buatKendaraan, warnai, kotak, sisi } from './kendaraan.js';
import { lipat, bahanBayang } from './tokoh.js';

const PUTIH = '#ffffff', GELAP = '#25282b', KACA = '#2c3940';
const kapsul = (r, l) => new THREE.CapsuleGeometry(r, l, 3, 8), bola = (r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 12, 8).scale(sx, sy, sz);

class Kumpulan {
  constructor(scene, mat, geo, maks) {
    const m = this.mesh = new THREE.InstancedMesh(geo, mat, maks);
    m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, putih); scene.add(m); this.n = 0; this.maks = maks;
  }
  tambah(matriks, warna = putih) { if (this.n < this.maks) { this.mesh.setMatrixAt(this.n, matriks); this.mesh.setColorAt(this.n++, warna); } }
  selesai() { const m = this.mesh; m.count = this.n; m.visible = this.n > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; this.n = 0; }
}
const putih = new THREE.Color(1, 1, 1);

const roda = (r, l, t, zs) => zs.flatMap((z) => [-1, 1].flatMap((s) => [warnai(new THREE.CylinderGeometry(r, r, t, 14), '#191817', s * l, r, z, 0, Math.PI / 2), warnai(new THREE.CylinderGeometry(r * 0.58, r * 0.58, t + 0.02, 10), '#a9acac', s * l, r, z, 0, Math.PI / 2)]));
const lampu = (x, y, d, b) => [-1, 1].flatMap((s) => [kotak('#fff2cf', 0.3, 0.13, 0.06, s * x, y, d), kotak('#a3221c', 0.16, 0.24, 0.06, s * (x + 0.06), y + 0.1, b)]).concat(kotak('#1b1a19', 0.46, 0.13, 0.04, 0, y - 0.2, d - 0.02), kotak('#1b1a19', 0.46, 0.13, 0.04, 0, y - 0.18, b + 0.02));
const BENTUK = {
  mobil: () => [sisi(PUTIH, 1.66, [[-2.08, 0.36], [-2.12, 0.74], [-1.2, 0.98], [2.02, 1.02], [2.1, 0.7], [2.06, 0.36]]), sisi(KACA, 1.5, [[-1.28, 0.95], [-0.5, 1.56], [1.72, 1.58], [2, 1]]), sisi(PUTIH, 1.46, [[-0.55, 1.52], [-0.42, 1.63], [1.62, 1.66], [1.78, 1.55]]),
    ...[-0.42, 0.42, 1.25].map((z) => kotak(PUTIH, 1.52, 0.6, 0.07, 0, 1.29, z)), ...roda(0.32, 0.76, 0.2, [-1.3, 1.32]), ...lampu(0.58, 0.72, -2.08, 2.1), ...[-1, 1].map((s) => kotak(PUTIH, 0.16, 0.12, 0.1, s * 0.9, 1.03, -0.85))],
  angkot: () => [sisi(PUTIH, 1.62, [[-1.95, 0.34], [-1.98, 0.92], [-1.72, 1.02], [2, 1.02], [2.02, 0.34]]), sisi(KACA, 1.5, [[-1.72, 0.98], [-1.2, 1.7], [1.94, 1.7], [1.98, 0.98]]), sisi(PUTIH, 1.58, [[-1.28, 1.66], [-1.15, 1.86], [1.9, 1.88], [1.98, 1.66]]),
    ...[-0.62, 0.35, 1.2, 1.94].map((z) => kotak(PUTIH, 1.54, 0.75, 0.08, 0, 1.34, z)), ...roda(0.3, 0.74, 0.19, [-1.25, 1.28]), ...lampu(0.56, 0.74, -1.98, 2.03), kotak('#e8e4d8', 1.65, 0.1, 3.6, 0, 0.8, 0.1)],
  pikap: () => [sisi(PUTIH, 1.6, [[-2.1, 0.4], [-2.12, 0.8], [-1.5, 0.98], [0.1, 1], [0.1, 0.4]]), sisi(KACA, 1.46, [[-1.5, 0.95], [-0.9, 1.6], [0, 1.6], [0.06, 0.95]]), sisi(PUTIH, 1.5, [[-0.95, 1.56], [-0.85, 1.68], [0, 1.68], [0.08, 1.56]]), kotak(PUTIH, 1.5, 0.62, 0.1, 0, 1.28, 0.04),
    kotak(GELAP, 1.3, 0.16, 2.2, 0, 0.5, 1.1), kotak(PUTIH, 1.68, 0.08, 2.1, 0, 0.68, 1.18), ...[-0.81, 0.81].map((x) => kotak(PUTIH, 0.06, 0.42, 2.1, x, 0.9, 1.18)), ...[0.15, 2.2].map((z) => kotak(PUTIH, 1.68, 0.42, 0.06, 0, 0.9, z)),
    ...[[-0.4, 0.7], [0.38, 0.8], [-0.35, 1.5], [0.4, 1.65]].map(([x, z]) => warnai(kapsul(0.24, 0.3), '#c9b98d', x, 0.94, z, Math.PI / 2)), ...roda(0.32, 0.74, 0.2, [-1.35, 1.35]), ...lampu(0.56, 0.74, -2.1, 2.22)],
};
// Titik lingkar tabrakan [z depan-belakang] dan jari-jarinya.
export const UKURAN = { mobil: [[-1.25, 0, 1.25], 0.85], angkot: [[-1.2, 0, 1.2], 0.84], pikap: [[-1.3, 0, 1.3], 0.84], motor: [[-0.45, 0.45], 0.42], sepeda: [[-0.45, 0.45], 0.4] };
export const JARAK_RODA = { mobil: 2.6, angkot: 2.5, pikap: 2.7, motor: KENDARAAN.motor.poros, sepeda: KENDARAAN.sepeda.poros };

function rata(akar, kecuali = []) { // semua jala sebuah model menjadi satu geometri
  akar.updateMatrixWorld(true); const g = [];
  akar.traverse((o) => { if (o.isMesh && !kecuali.includes(o)) g.push(o.geometry.clone().applyMatrix4(o.matrixWorld)); }); return mergeGeometries(g);
}

export function buatKeramaian3D(scene, maks) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), K = {}, baru = (n, geo, m = maks, bahan = mat) => { K[n] = new Kumpulan(scene, bahan, Array.isArray(geo) ? mergeGeometries(geo) : geo, m); };
  baru('bayang', new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), maks * 2, bahanBayang());
  baru('baju', [warnai(new THREE.CylinderGeometry(0.2, 0.185, 0.46, 12).scale(1, 1, 0.76), PUTIH, 0, 0.27, 0), warnai(bola(0.2, 1, 0.42, 0.68), PUTIH, 0, 0.5, 0)]);
  baru('pinggul', warnai(kapsul(0.16, 0.12).scale(1.05, 1, 0.8), PUTIH));
  baru('kepala', [warnai(new THREE.CylinderGeometry(0.055, 0.06, 0.12, 8), PUTIH), warnai(bola(0.105, 0.92, 1.15, 1), PUTIH, 0, 0.13, 0), warnai(bola(0.112, 0.95, 1, 0.95), '#1b1512', 0, 0.155, 0.018), warnai(bola(0.02), PUTIH, 0, 0.12, -0.108), ...[-0.038, 0.038].map((x) => warnai(bola(0.012), '#1b1512', x, 0.15, -0.098))]);
  baru('kerudung', [warnai(new THREE.SphereGeometry(0.135, 14, 10, 0, Math.PI * 2, 0, 1.96).rotateX(0.8), PUTIH, 0, 0.14, 0.012), warnai(new THREE.CylinderGeometry(0.13, 0.255, 0.23, 16, 1, true).scale(1, 1, 0.84), PUTIH, 0, -0.075, 0.012)]);
  baru('topi', [warnai(bola(0.12, 1, 0.75, 1), PUTIH, 0, 0.2, 0.01), warnai(new THREE.BoxGeometry(0.17, 0.014, 0.11), PUTIH, 0, 0.2, -0.14)]);
  baru('helm', [warnai(new THREE.SphereGeometry(0.148, 14, 10, 0, Math.PI * 2, 0, 1.75).scale(0.95, 1, 1.05), PUTIH, 0, 0.16, 0.012), warnai(new THREE.BoxGeometry(0.2, 0.014, 0.08), GELAP, 0, 0.215, -0.16, 0.25)]);
  baru('lengan', warnai(kapsul(0.055, 0.2), PUTIH, 0, -0.13, 0), maks * 2);
  baru('tangan', warnai(kapsul(0.044, 0.18), PUTIH, 0, -0.11, 0), maks * 2); baru('telapak', warnai(bola(0.05, 0.8, 1.2, 1), PUTIH, 0, -0.25, 0), maks * 2);
  baru('paha', warnai(kapsul(0.08, 0.28), PUTIH, 0, -0.19, 0), maks * 2);
  baru('betis', [warnai(kapsul(0.062, 0.28), PUTIH, 0, -0.18, 0), warnai(new THREE.BoxGeometry(0.1, 0.085, 0.25), '#3a3230', 0, -0.417, -0.04)], maks * 2);
  baru('rok', warnai(new THREE.CylinderGeometry(0.165, 0.25, 0.78, 14).scale(1, 1, 0.85), PUTIH, 0, -0.4, 0));
  for (const j of Object.keys(BENTUK)) baru(j, BENTUK[j]());
  for (const j of ['motor', 'sepeda']) { const k = buatKendaraan(j, mat, PUTIH); baru(j, rata(k, k.userData.putar)); }
  { const k = buatKendaraan('sepeda', mat), [e, ...p] = k.userData.putar; k.userData.jalan(0, 0, 0, false); k.updateMatrixWorld(true); const b = KENDARAAN.sepeda.engkol, g = mergeGeometries([e, ...p].map((o) => o.geometry.clone().applyMatrix4(o.matrixWorld))).translate(0, -b[0], -b[1]); baru('engkol', g); }
  baru('bola', [warnai(new THREE.IcosahedronGeometry(0.115, 1), PUTIH), ...[[0, 1, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1], [0, -1, 0]].map((v) => warnai(new THREE.SphereGeometry(0.045, 6, 5), GELAP, ...v.map((a) => a * 0.082)))], 1);

  // Satu kerangka dipakai bergantian untuk semua orang.
  const G = (induk, x = 0, y = 0, z = 0) => { const g = new THREE.Object3D(); g.position.set(x, y, z); induk?.add(g); return g; };
  const akar = G(), badan = G(akar), dada = G(badan, 0, 0.88), kepala = G(dada, 0, 0.6); akar.rotation.order = 'YXZ';
  const lengan = [-1, 1].map((s) => { const a = G(dada, s * 0.235, 0.5); return [a, G(a, 0, -0.27)]; }), kaki = [-1, 1].map((s) => { const a = G(badan, s * 0.095, 0.86); return [a, G(a, 0, -0.4)]; }), rok = G(badan, 0, 0.88);
  const eng = G(akar), datar = G(); datar.rotation.order = 'YXZ';

  const bayang = (o, w, p) => { datar.position.set(o.x, o.y + 0.03, o.z); datar.rotation.set(o.tanjak || 0, o.yaw, 0); datar.scale.set(w, 1, p); datar.updateMatrix(); K.bayang.tambah(datar.matrix); };
  // o: { x, y, z, yaw, rupa, pose: 'jalan'|'diam'|'duduk'|'naik', laju, fase, t, tengok, lambai, kendaraan, putar, miring, tanjak, tinggi }
  function orang(o) {
    const r = o.rupa, k = Math.min(1, (o.laju || 0) / 1.3), s = Math.sin(o.fase || 0), lari = THREE.MathUtils.clamp(((o.laju || 0) - 2.2) / 2.5, 0, 1), t = o.t || 0, naik = o.pose === 'naik';
    akar.position.set(o.x, o.y, o.z); akar.rotation.set(o.tanjak || 0, o.yaw, o.miring || 0); akar.scale.setScalar(naik ? 1 : r.tinggi);
    badan.position.set(0, 0, 0); dada.rotation.set(0, 0, 0); kepala.rotation.set(0, o.tengok || 0, 0);
    if (naik) {
      const N = KENDARAAN[o.kendaraan], [dy, dz] = N.duduk, c = N.condong, [gx, gy, gz] = N.setang;
      badan.position.set(0, dy, dz); dada.rotation.x = -c; kepala.rotation.x = c * 0.92;
      kaki.forEach((p, i) => { let [y, z] = N.pijakan || []; if (N.engkol) { const q = (i ? 1 : -1) * N.engkol[2]; y = N.engkol[0] + q * Math.cos(o.putar) + 0.09; z = N.engkol[1] - q * Math.sin(o.putar) + 0.03; } lipat(p, 0.4, 0.417, y - dy - 0.86, z - dz, 1); });
      const y = gy - dy - 0.88, z = gz - dz; lengan.forEach((p) => { lipat(p, 0.27, 0.25, y * Math.cos(c) - z * Math.sin(c) - 0.5, y * Math.sin(c) + z * Math.cos(c), -1); p[0].rotation.z = 0; });
    } else if (o.pose === 'duduk') {
      badan.position.y = -0.33; dada.rotation.x = 0.06; kaki.forEach((p, i) => lipat(p, 0.4, 0.417, -0.42, -0.4 - i * 0.06, 1));
      lengan.forEach((p, i) => { p[0].rotation.set(0.35 + Math.sin(t * 0.9 + i) * 0.05, 0, (i ? 1 : -1) * 0.06); p[1].rotation.x = 0.75; });
    } else {
      badan.position.y = -0.03 * k * (1 - Math.abs(s)); dada.rotation.set(-0.04 * k - lari * 0.12, s * 0.08 * k, 0);
      kaki.forEach(([a, b], i) => { const u = i ? s : -s, c = (i ? 1 : -1) * Math.cos(o.fase || 0); a.rotation.x = u * (0.42 + lari * 0.35) * k; b.rotation.x = -(0.06 + Math.max(0, c) * (0.6 + lari * 0.6)) * k; });
      const isyarat = o.pose === 'diam' && o.bicara ? Math.max(0, Math.sin(t * 0.7 + o.bicara)) : 0; // tangan bergerak saat mengobrol
      lengan.forEach(([a, b], i) => { a.rotation.set((i ? -s : s) * 0.42 * k + (i ? isyarat * (0.55 + Math.sin(t * 3.1) * 0.12) : 0), 0, (i ? 1 : -1) * 0.09); b.rotation.x = 0.12 + k * 0.22 + lari * 0.9 + (i ? isyarat * 0.9 : 0); });
      if (o.lambai > 0) { lengan[1][0].rotation.set(0, 0, 2.6); lengan[1][1].rotation.set(0, 0, 0); lengan[1][1].rotation.z = Math.sin(t * 9) * 0.4; } else lengan[1][1].rotation.z = 0;
    }
    if (naik || o.pose === 'duduk') lengan[1][1].rotation.z = 0;
    akar.updateMatrixWorld(true);
    K.baju.tambah(dada.matrixWorld, r.baju); K.pinggul.tambah(dada.matrixWorld, r.celana); K.kepala.tambah(kepala.matrixWorld, r.kulit);
    if (o.kendaraan === 'motor') K.helm.tambah(kepala.matrixWorld, r.tutup); else if (r.kerudung) K.kerudung.tambah(kepala.matrixWorld, r.tutup); else if (r.topi) K.topi.tambah(kepala.matrixWorld, r.tutup);
    for (const [a, b] of lengan) { K.lengan.tambah(a.matrixWorld, r.baju); K.tangan.tambah(b.matrixWorld, r.panjang ? r.baju : r.kulit); K.telapak.tambah(b.matrixWorld, r.kulit); }
    const pakaiRok = r.rok && !naik && o.pose !== 'duduk';
    if (pakaiRok) { rok.rotation.x = s * 0.07 * k; rok.updateMatrixWorld(true); K.rok.tambah(rok.matrixWorld, r.celana); }
    for (const [a, b] of kaki) { if (!pakaiRok) K.paha.tambah(a.matrixWorld, r.celana); K.betis.tambah(b.matrixWorld, r.celana); }
    if (!naik) bayang(o, 0.95, 0.95);
  }
  function kendaraan(o) {
    akar.position.set(o.x, o.y, o.z); akar.rotation.set(o.tanjak, o.yaw, o.miring); akar.scale.setScalar(1);
    if (o.jenis === 'sepeda') { const [by, bz] = KENDARAAN.sepeda.engkol; eng.position.set(0, by, bz); eng.rotation.x = -o.putar; }
    akar.updateMatrixWorld(true); K[o.jenis].tambah(akar.matrixWorld, o.warna);
    if (o.jenis === 'sepeda') K.engkol.tambah(eng.matrixWorld);
    const dua = o.jenis === 'motor' || o.jenis === 'sepeda'; bayang(o, dua ? 1 : 2.5, dua ? 2.3 : 5.4);
    if (dua) orang({ ...o, pose: 'naik', kendaraan: o.jenis });
  }
  const m4 = new THREE.Matrix4();
  return { orang, kendaraan, bolaKaki: (x, y, z, g) => { m4.makeRotationFromEuler(new THREE.Euler(g, 0, g * 0.7)).setPosition(x, y + 0.12, z); K.bola.tambah(m4); datar.position.set(x, y + 0.03, z); datar.rotation.set(0, 0, 0); datar.scale.set(0.4, 1, 0.4); datar.updateMatrix(); K.bayang.tambah(datar.matrix); }, selesai: () => { for (const k of Object.values(K)) k.selesai(); } };
}

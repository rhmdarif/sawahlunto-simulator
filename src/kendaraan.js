// Sepeda dan sepeda motor: model, ukuran duduk pengendara, dan sifat jalannya. Muka kendaraan menghadap -z, seperti karakter.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Satuan meter dan detik. duduk/setang/pijakan dipakai karakter untuk menaruh badan, tangan, dan kaki.
export const KENDARAAN = {
  sepeda: { maks: 9, mundur: 1.4, gas: 3, rem: 9, luncur: 0.8, poros: 1.06, hidung: 0.75, kamera: 4.5, duduk: [0.1, 0.25], condong: 0.38, setang: [0.25, 1.06, -0.24], garpu: -0.55, engkol: [0.29, 0.03, 0.165], roda: 0.33 },
  motor: { maks: 15, mundur: 1.8, gas: 5.5, rem: 13, luncur: 2.2, poros: 1.24, hidung: 0.85, kamera: 5.2, duduk: [0.08, 0.2], condong: 0.35, setang: [0.27, 1.02, -0.26], garpu: -0.58, pijakan: [0.385, -0.12], roda: 0.29,
    bonceng: { duduk: [0.13, 0.6], condong: 0.1, tangan: [1.1, 0.27], kaki: [0.4, 0.34] } },
};

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function warnai(geo, warna, x = 0, y = 0, z = 0, rx = 0, rz = 0) {
  const g = geo.index ? geo.toNonIndexed() : geo, c = new THREE.Color(warna), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv');
  return g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz)).setPosition(x, y, z));
}
export const pipa = (warna, r, p, q) => {
  const a = V(...p), d = V(...q).sub(a), l = d.length(), g = warnai(new THREE.CylinderGeometry(r, r, l, 8), warna);
  return g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).setPosition(...V(...p).add(V(...q)).multiplyScalar(0.5)));
};
export const kotak = (warna, w, h, d, x, y, z, rx = 0) => warnai(new THREE.BoxGeometry(w, h, d), warna, x, y, z, rx);
// Bentuk dari samping: titik [z, y], ditebalkan ke kiri dan kanan.
export const sisi = (warna, tebal, pts) => {
  const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y))), b = 0.025;
  const g = new THREE.ExtrudeGeometry(s, { depth: tebal - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 });
  g.translate(0, 0, -(tebal - b * 2) / 2).rotateY(Math.PI / 2); return warnai(g, warna);
};
const ban = (r, tebal, pelek, jari) => [warnai(new THREE.TorusGeometry(r - tebal, tebal, 8, 28).rotateY(Math.PI / 2), '#1d1b1a'), warnai(new THREE.TorusGeometry(r - tebal * 2.1, tebal * 0.45, 6, 28).rotateY(Math.PI / 2), pelek),
  warnai(new THREE.CylinderGeometry(0.035, 0.035, 0.09, 10), pelek, 0, 0, 0, 0, Math.PI / 2), ...jari];

export function buatKendaraan(jenis, mat, cat = '#1f5f78') {
  const K = KENDARAAN[jenis], akar = new THREE.Group(), setir = new THREE.Group(); setir.position.z = K.garpu; akar.add(setir);
  const jala = (geo, induk, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(mergeGeometries(geo), mat); m.position.set(x, y, z); induk.add(m); return m; };
  const [gx, gy, gz] = K.setang, g = gz - K.garpu;
  let depan, belakang, engkol = null; const pedal = [];
  if (jenis === 'sepeda') { // sepeda kumbang: rangka hitam, boncengan, spakbor
    const hitam = '#25282b', krom = '#b9bcbc', cokelat = '#6a4026';
    const jari = () => Array.from({ length: 9 }, (_, i) => { const a = (i * Math.PI) / 9; return pipa(krom, 0.003, [0, Math.cos(a) * 0.29, Math.sin(a) * 0.29], [0, -Math.cos(a) * 0.29, -Math.sin(a) * 0.29]); });
    const [by, bz] = K.engkol, zb = K.garpu + K.poros, kepala = [0, 0.84, -0.4];
    jala([pipa(hitam, 0.017, kepala, [0, 0.7, 0.2]), pipa(hitam, 0.02, [0, 0.66, -0.45], [0, by, bz]), pipa(hitam, 0.017, [0, by, bz], [0, 0.74, 0.22]),
      ...[-0.05, 0.05].flatMap((x) => [pipa(hitam, 0.01, [x, by, bz], [x, K.roda, zb]), pipa(hitam, 0.009, [x, 0.68, 0.2], [x, K.roda, zb]), pipa(hitam, 0.007, [x, 0.72, 0.72], [x, K.roda, zb])]),
      warnai(new THREE.SphereGeometry(0.1, 12, 8).scale(1.05, 0.38, 1.35), cokelat, 0, 0.77, 0.27), kotak(krom, 0.13, 0.015, 0.42, 0, 0.72, 0.56), kotak(hitam, 0.04, 0.03, 0.03, 0, 0.6, 0.86), kotak('#b32a22', 0.04, 0.045, 0.02, 0, 0.62, 0.88),
      warnai(new THREE.TorusGeometry(K.roda + 0.025, 0.018, 5, 16, Math.PI * 0.8).rotateY(-Math.PI / 2).rotateX(0.35), hitam, 0, K.roda, zb), kotak(hitam, 0.015, 0.09, 0.36, 0.06, 0.32, 0.26)], akar);
    jala([...[-0.05, 0.05].map((x) => pipa(krom, 0.011, [x, 0.66, 0.1], [x, K.roda, 0])), pipa(hitam, 0.02, [0, 0.64, 0.1], [0, 0.93, 0.17]), pipa(krom, 0.012, [0, 0.93, 0.17], [0, gy, g - 0.1]),
      ...[-1, 1].flatMap((s) => [pipa(krom, 0.011, [0, gy, g - 0.1], [s * gx, gy, g - 0.07]), pipa(cokelat, 0.018, [s * gx, gy, g - 0.08], [s * gx, gy - 0.01, g + 0.07])]),
      warnai(new THREE.CylinderGeometry(0.05, 0.03, 0.07, 14), krom, 0, 0.86, 0.07, Math.PI / 2 * 3), warnai(new THREE.TorusGeometry(K.roda + 0.025, 0.018, 5, 16, Math.PI * 0.7).rotateY(-Math.PI / 2).rotateX(-0.1), hitam, 0, K.roda, 0)], setir);
    depan = jala(ban(K.roda, 0.02, krom, jari()), setir, 0, K.roda, 0); belakang = jala(ban(K.roda, 0.02, krom, jari()), akar, 0, K.roda, zb);
    engkol = jala([warnai(new THREE.TorusGeometry(0.085, 0.01, 5, 20).rotateY(Math.PI / 2), krom, 0.06), ...[-1, 1].map((s) => pipa(krom, 0.011, [s * 0.07, 0, 0], [s * 0.08, s * K.engkol[2], 0]))], akar, 0, by, bz);
    for (const s of [-1, 1]) pedal.push(jala([kotak('#1d1b1a', 0.09, 0.025, 0.08, s * 0.12, 0, 0)], akar));
  } else { // motor bebek tanpa merek
    const gelap = '#26282a', krom = '#b4b6b6', zb = K.garpu + K.poros;
    const jari = () => Array.from({ length: 3 }, (_, i) => { const a = (i * Math.PI) / 3; return kotak(krom, 0.03, 0.42, 0.035, 0, 0, 0, a); });
    jala([sisi(cat, 0.17, [[-0.36, 0.84], [-0.27, 0.86], [-0.13, 0.5], [0.05, 0.46], [0.12, 0.62], [0.5, 0.68], [0.86, 0.8], [0.84, 0.7], [0.55, 0.52], [0.2, 0.36], [-0.2, 0.36]]),
      sisi('#e8e4d8', 0.36, [[-0.39, 0.86], [-0.33, 0.86], [-0.19, 0.42], [-0.25, 0.4]]), sisi(gelap, 0.23, [[-0.02, 0.7], [0.1, 0.755], [0.45, 0.765], [0.76, 0.85], [0.78, 0.8], [0.45, 0.68], [0.05, 0.63]]),
      kotak(gelap, 0.2, 0.2, 0.32, 0, 0.32, 0.03), warnai(new THREE.CylinderGeometry(0.085, 0.085, 0.26, 14), krom, 0, 0.3, 0.12, 0, Math.PI / 2), kotak(gelap, 0.05, 0.05, 0.5, -0.09, 0.3, 0.42),
      pipa(krom, 0.042, [0.15, 0.27, 0.25], [0.17, 0.36, 0.82]), ...[-1, 1].map((s) => pipa(krom, 0.018, [s * 0.12, 0.6, 0.5], [s * 0.12, K.roda, zb])), pipa(gelap, 0.016, [-0.27, 0.28, -0.12], [0.27, 0.28, -0.12]),
      ...[-1, 1].map((s) => kotak('#1a1918', 0.1, 0.03, 0.08, s * 0.22, 0.285, -0.12)), kotak('#b32a22', 0.14, 0.06, 0.03, 0, 0.77, 0.88), kotak('#1c1b1a', 0.16, 0.1, 0.012, 0, 0.6, 0.88), pipa(krom, 0.012, [-0.1, 0.86, 0.8], [0.1, 0.86, 0.8]), warnai(new THREE.TorusGeometry(0.33, 0.035, 5, 14, Math.PI * 0.7).rotateY(-Math.PI / 2).rotateX(0.3), gelap, 0, K.roda, zb)], akar);
    jala([...[-0.075, 0.075].map((x) => pipa(krom, 0.02, [x, 0.72, 0.17], [x, K.roda, 0])), sisi(cat, 0.24, [[0.1, 0.9], [0.13, 1.03], [0.24, 1.05], [0.32, 0.98], [0.3, 0.88]]), warnai(new THREE.SphereGeometry(0.075, 14, 10).scale(1.2, 0.85, 0.5), '#fff2cf', 0, 0.955, 0.095), kotak(gelap, 0.14, 0.012, 0.09, 0, 1.075, 0.2, 0.25),
      ...[-1, 1].flatMap((s) => [pipa(gelap, 0.013, [0, 1.0, 0.2], [s * 0.17, gy, g]), pipa('#1a1918', 0.02, [s * 0.17, gy, g], [s * (gx + 0.06), gy, g + 0.03]), pipa(gelap, 0.006, [s * 0.18, gy, g], [s * 0.24, 1.2, g - 0.03]), warnai(new THREE.SphereGeometry(0.055, 10, 8).scale(1.2, 0.8, 0.3), gelap, s * 0.25, 1.23, g - 0.03), kotak('#d9862b', 0.05, 0.035, 0.03, s * 0.14, 0.96, 0.12)]),
      warnai(new THREE.TorusGeometry(0.325, 0.045, 5, 14, Math.PI * 0.62).rotateY(-Math.PI / 2).rotateX(-0.05), cat, 0, K.roda, 0)], setir);
    depan = jala(ban(K.roda, 0.042, krom, jari()), setir, 0, K.roda, 0); belakang = jala(ban(K.roda, 0.046, krom, jari()), akar, 0, K.roda, zb);
  }
  let putar = 0; akar.userData.putar = [engkol, ...pedal].filter(Boolean);
  // Mengembalikan letak pergelangan kaki dan genggaman tangan [y, z] di ruang kendaraan, urutan kiri lalu kanan.
  akar.userData.jalan = (dt, laju, belok, mengayuh) => {
    depan.rotation.x -= (laju * dt) / K.roda; belakang.rotation.x = depan.rotation.x; setir.rotation.y = belok;
    const tangan = [-1, 1].map((s) => [gy, K.garpu - s * gx * Math.sin(belok) + g * Math.cos(belok)]);
    if (!engkol) return { tangan, kaki: [K.pijakan, K.pijakan] };
    if (mengayuh) putar += (laju * dt) / K.roda / 2.4;
    engkol.rotation.x = -putar;
    const [by, bz, r] = K.engkol, kaki = [-1, 1].map((s, i) => { const y = by + s * r * Math.cos(putar), z = bz - s * r * Math.sin(putar); pedal[i].position.set(0, y, z); return [y + 0.09, z + 0.03]; });
    return { tangan, kaki };
  };
  return akar;
}

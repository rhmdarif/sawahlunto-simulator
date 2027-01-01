// Karakter pemain untuk kamera orang ketiga, dan penghitung agar kamera tidak menembus tembok atau atap.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { M } from './materials.js';
import { KENDARAAN, buatKendaraan, warnai } from './kendaraan.js';

const KULIT = '#a9714c', CELANA = '#4b4238', SEPATU = '#2a2523', TOPI = '#b98f52', RAMBUT = '#231a16';

// Dua ruas (paha-betis atau lengan) dilipat supaya ujungnya sampai di [y, z] dari pangkalnya. tekuk 1 = lutut ke depan, -1 = siku ke belakang.
export const lipat = ([a, b], p, q, y, z, tekuk) => {
  const d = Math.min(Math.hypot(y, z), (p + q) * 0.995), arah = Math.atan2(-z, -y);
  a.rotation.x = arah + tekuk * Math.acos(THREE.MathUtils.clamp((p * p + d * d - q * q) / (2 * p * d), -1, 1));
  b.rotation.x = -tekuk * (Math.PI - Math.acos(THREE.MathUtils.clamp((p * p + q * q - d * d) / (2 * p * q), -1, 1)));
};
// Bayangan matahari dihitung jarang demi kelancaran, jadi semua yang bergerak memakai bayangan bulat sendiri.
export function bahanBayang() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 4, 32, 32, 31); gr.addColorStop(0, 'rgba(20,18,15,.55)'); gr.addColorStop(1, 'rgba(20,18,15,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -30, polygonOffsetUnits: -60 });
}

// ---------- karakter: pelancong bertopi dan beransel, muka menghadap -z seperti kamera ----------
// Pemain lain memakai baju dan ransel berwarna lain.
export function buatTokoh(BAJU = '#ead9b0', TAS = '#8f2a22') {
  const TUTUP = `#${new THREE.Color(TAS).multiplyScalar(0.62).getHexString()}`;
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const kapsul = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10), bola = (r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 14, 10).scale(sx, sy, sz);
  const bagian = (induk, x, y, z, geo) => { const g = new THREE.Group(); g.position.set(x, y, z); g.add(new THREE.Mesh(mergeGeometries(geo), mat)); induk.add(g); return g; };

  const akar = new THREE.Group(), poros = new THREE.Group(), badan = new THREE.Group(); akar.add(poros); poros.add(badan); poros.rotation.order = 'YXZ';
  const tunggangan = Object.fromEntries(Object.keys(KENDARAAN).map((j) => { const k = buatKendaraan(j, mat); k.visible = false; poros.add(k); return [j, k]; }));
  const dada = bagian(badan, 0, 0.88, 0, [
    warnai(kapsul(0.16, 0.12).scale(1.05, 1, 0.8), CELANA, 0, 0, 0),
    warnai(new THREE.CylinderGeometry(0.2, 0.17, 0.44, 14).scale(1, 1, 0.68), BAJU, 0, 0.28, 0),
    warnai(bola(0.2, 1, 0.42, 0.68), BAJU, 0, 0.5, 0),
    warnai(new THREE.CylinderGeometry(0.178, 0.178, 0.05, 14).scale(1, 1, 0.72), SEPATU, 0, 0.08, 0),
    ...[-0.11, 0.11].map((x) => warnai(new THREE.BoxGeometry(0.045, 0.36, 0.03), TAS, x, 0.36, -0.135)),
  ]);
  const ransel = bagian(dada, 0, 0, 0, [warnai(new THREE.BoxGeometry(0.3, 0.38, 0.15), TAS, 0, 0.32, 0.2), warnai(new THREE.BoxGeometry(0.24, 0.16, 0.07), TUTUP, 0, 0.23, 0.3), warnai(new THREE.BoxGeometry(0.31, 0.08, 0.17), TUTUP, 0, 0.5, 0.2)]);
  const kepala = bagian(dada, 0, 0.6, 0, [
    warnai(new THREE.CylinderGeometry(0.055, 0.06, 0.12, 10), KULIT, 0, 0, 0), warnai(bola(0.105, 0.92, 1.15, 1), KULIT, 0, 0.13, 0), warnai(bola(0.112, 0.95, 1, 0.95), RAMBUT, 0, 0.155, 0.018),
    warnai(bola(0.02), KULIT, 0, 0.12, -0.108), ...[-0.038, 0.038].map((x) => warnai(bola(0.012), RAMBUT, x, 0.15, -0.098)),
  ]);
  const topi = bagian(kepala, 0, 0, 0, [
    warnai(new THREE.CylinderGeometry(0.2, 0.215, 0.018, 20), TOPI, 0, 0.2, 0), warnai(new THREE.CylinderGeometry(0.095, 0.118, 0.11, 16), TOPI, 0, 0.255, 0), warnai(new THREE.CylinderGeometry(0.119, 0.121, 0.03, 16), TAS, 0, 0.218, 0),
  ]);
  const helm = bagian(kepala, 0, 0, 0, [warnai(new THREE.SphereGeometry(0.148, 18, 12, 0, Math.PI * 2, 0, 1.75).scale(0.95, 1, 1.05), '#e8e4d8', 0, 0.16, 0.012), warnai(new THREE.CylinderGeometry(0.142, 0.143, 0.03, 18, 1, true).scale(1, 1, 1.05), TAS, 0, 0.15, 0.012), warnai(new THREE.BoxGeometry(0.2, 0.014, 0.08), '#2a2523', 0, 0.215, -0.16, 0.25)]);
  const lengan = [-1, 1].map((s) => {
    const atas = bagian(dada, s * 0.235, 0.5, 0, [warnai(kapsul(0.055, 0.2), BAJU, 0, -0.13, 0)]); atas.rotation.z = s * 0.09;
    const bawah = bagian(atas, 0, -0.27, 0, [warnai(kapsul(0.042, 0.18), KULIT, 0, -0.11, 0), warnai(bola(0.05, 0.8, 1.2, 1), KULIT, 0, -0.25, 0)]);
    return [atas, bawah];
  });
  const kaki = [-1, 1].map((s) => {
    const atas = bagian(badan, s * 0.095, 0.86, 0, [warnai(kapsul(0.08, 0.28), CELANA, 0, -0.19, 0)]);
    const bawah = bagian(atas, 0, -0.4, 0, [warnai(kapsul(0.062, 0.28), CELANA, 0, -0.18, 0), warnai(new THREE.BoxGeometry(0.1, 0.085, 0.25), SEPATU, 0, -0.417, -0.04)]);
    return [atas, bawah];
  });
  const bayang = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), bahanBayang());
  akar.add(bayang); akar.visible = false;

  const naik = (dt, k) => {
    const B = k.bonceng && KENDARAAN[k.jenis].bonceng, K = B || KENDARAAN[k.jenis], [dy, dz] = K.duduk, c = K.condong; // pembonceng: pegangan di pinggang pengemudi
    const t = B ? { tangan: [B.tangan, B.tangan], kaki: [B.kaki, B.kaki] } : tunggangan[k.jenis].userData.jalan(dt, k.laju, k.setir, k.gas);
    badan.position.set(0, dy, dz); dada.rotation.set(-c, 0, 0); dada.scale.y = 1; kepala.rotation.x = c * 0.92;
    kaki.forEach((r, i) => lipat(r, 0.4, 0.417, t.kaki[i][0] - dy - 0.86, t.kaki[i][1] - dz, 1));
    lengan.forEach((r, i) => { // letak genggaman diputar ke ruang dada yang condong
      const y = t.tangan[i][0] - dy - 0.88, z = t.tangan[i][1] - dz; lipat(r, 0.27, 0.25, y * Math.cos(c) - z * Math.sin(c) - 0.5, y * Math.sin(c) + z * Math.cos(c), -1); r[0].rotation.z = 0;
    });
  };
  const atasY = new THREE.Vector3(0, 0, 1), q = new THREE.Quaternion(), n = new THREE.Vector3();
  let laju = 0, waktu = 0;
  const melambai = () => { const [a, b] = lengan[1]; a.rotation.set(0, 0, 2.6); b.rotation.set(0, 0, Math.sin(waktu * 9) * 0.4); };
  // kecepatan dalam m/dtk; fase maju pi tiap satu langkah
  // kendara: null saat berjalan kaki, atau { jenis, laju, setir, miring, tanjak, gas, bonceng: duduk di belakang, membawa: ada yang duduk di belakang }
  akar.userData.gerak = (dt, kecepatan, fase, arah, normal, kendara, orang3, lambai = 0) => {
    laju += (kecepatan - laju) * Math.min(1, dt * 9); waktu += dt;
    const k = Math.min(1, laju / 4), lari = THREE.MathUtils.clamp((laju - 4.6) / 4, 0, 1), s = Math.sin(fase);
    for (const [j, v] of Object.entries(tunggangan)) v.visible = kendara?.jenis === j && !kendara.bonceng; ransel.visible = !kendara?.membawa;
    badan.visible = bayang.visible = orang3; helm.visible = kendara?.jenis === 'motor'; topi.visible = !helm.visible;
    poros.rotation.set(kendara?.tanjak || 0, arah, kendara?.miring || 0);
    n.set(...normal); bayang.quaternion.copy(q.setFromUnitVectors(atasY, n)).multiply(q.setFromAxisAngle(atasY, arah)); bayang.position.copy(n).multiplyScalar(0.02); bayang.scale.set(1, kendara ? 2.1 : 1, 1); if (kendara?.bonceng) bayang.visible = false;
    lengan[1][1].rotation.z = 0;
    if (kendara) { laju = 0; naik(dt, kendara); if (lambai > 0) melambai(); return; }
    badan.position.z = 0; lengan.forEach(([a], i) => { a.rotation.z = (i ? 1 : -1) * 0.09; });
    badan.position.y = -0.035 * k * (1 - Math.abs(s)) + lari * 0.05 * Math.abs(Math.cos(fase)); dada.rotation.x = -0.05 * k - 0.16 * lari; dada.rotation.y = s * 0.1 * k; kepala.rotation.x = -dada.rotation.x * 0.7;
    dada.scale.y = 1 + Math.sin(waktu * 1.8) * 0.006 * (1 - k);
    kaki.forEach(([a, b], i) => { const t = i ? s : -s, c = (i ? 1 : -1) * Math.cos(fase); a.rotation.x = t * (0.55 + lari * 0.3) * k; b.rotation.x = -(0.08 + Math.max(0, c) * (0.75 + lari * 0.65)) * k; });
    lengan.forEach(([a, b], i) => { a.rotation.x = (i ? -s : s) * (0.45 + lari * 0.35) * k; b.rotation.x = (0.12 + k * 0.25 + lari * 1.05); });
    if (lambai > 0) melambai();
  };
  return akar;
}

// ---------- indeks segitiga per petak 6 m, supaya satu sinar pendek hanya memeriksa beberapa petak ----------
class Segitiga {
  constructor(scene, dipakai, lebarMin) {
    const S = 6; this.S = S; this.petak = new Map(); this.tampung = [];
    scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.geometry.index || !dipakai(o.material)) return;
      const p = o.geometry.attributes.position.array, no = this.tampung.push(p) - 1;
      for (let i = 0; i < p.length; i += 9) {
        const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2];
        const luas = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx), sisi = Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(ux - vx, uy - vy, uz - vz));
        if (!(luas / sisi > lebarMin)) continue; // tiang, jeruji, dan kabel tidak menahan kamera
        const x0 = Math.floor(Math.min(p[i], p[i + 3], p[i + 6]) / S), x1 = Math.floor(Math.max(p[i], p[i + 3], p[i + 6]) / S), z0 = Math.floor(Math.min(p[i + 2], p[i + 5], p[i + 8]) / S), z1 = Math.floor(Math.max(p[i + 2], p[i + 5], p[i + 8]) / S);
        for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) { const k = a * 4096 + b; let l = this.petak.get(k); if (!l) this.petak.set(k, l = []); l.push(no, i); }
      }
    });
  }
  // Jarak ke segitiga pertama di sepanjang arah satuan d, atau `jauh` bila tidak ada. Normalnya di this.n.
  sinar(ox, oy, oz, dx, dy, dz, jauh) {
    const { S } = this, ex = ox + dx * jauh, ez = oz + dz * jauh; let t0 = jauh;
    for (let a = Math.floor(Math.min(ox, ex) / S); a <= Math.floor(Math.max(ox, ex) / S); a++) for (let b = Math.floor(Math.min(oz, ez) / S); b <= Math.floor(Math.max(oz, ez) / S); b++) {
      const l = this.petak.get(a * 4096 + b); if (!l) continue;
      for (let j = 0; j < l.length; j += 2) {
        const p = this.tampung[l[j]], i = l[j + 1], ax = p[i], ay = p[i + 1], az = p[i + 2];
        const ux = p[i + 3] - ax, uy = p[i + 4] - ay, uz = p[i + 5] - az, vx = p[i + 6] - ax, vy = p[i + 7] - ay, vz = p[i + 8] - az;
        const hx = dy * vz - dz * vy, hy = dz * vx - dx * vz, hz = dx * vy - dy * vx, det = ux * hx + uy * hy + uz * hz;
        if (Math.abs(det) < 1e-9) continue;
        const sx = ox - ax, sy = oy - ay, sz = oz - az, u = (sx * hx + sy * hy + sz * hz) / det; if (u < 0 || u > 1) continue;
        const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = (dx * qx + dy * qy + dz * qz) / det; if (v < 0 || u + v > 1) continue;
        const t = (vx * qx + vy * qy + vz * qz) / det;
        if (t > 0 && t < t0) { t0 = t; const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, r = Math.sign(ny || 1) / Math.hypot(nx, ny, nz); this.n = [nx * r, ny * r, nz * r]; }
      }
    }
    return t0;
  }
}
export function buatPenjaga(scene) {
  const tembus = new Set([M.palm, M.lamp]);
  return { tembok: new Segitiga(scene, (m) => !m.userData.noCast && !tembus.has(m), 0.28), lantai: new Segitiga(scene, (m) => m.userData.noCast && m !== M.kabel && m !== M.air, 0) };
}

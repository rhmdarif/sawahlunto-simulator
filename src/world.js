import * as THREE from 'three';
import { Builder } from './builder.js';
import { M, rnd, sign } from './materials.js';
import { POINTS, LINIMASA } from './content.js';
import { TEMPAT } from './tempat.js';
import { kawasan, masjid, stasiun, gluckauf } from './kawasan.js';
import { bangunKota, tinggi, tree } from './kota.js';
import { wisataBaru } from './wisata.js';
import { gerbongMakItam } from './kereta.js';
import { rambuJalan } from './rambu.js';

export const BOUNDS = { x0: -345, x1: 460, z0: -430, z1: 550 };
const E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI;

const arch = (w, h) => {
  const s = new THREE.Shape(), r = w / 2;
  s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.lineTo(-r, 0);
  return s;
};
const lancet = (w, h) => {
  const s = new THREE.Shape(), r = w / 2;
  s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h * 0.55);
  s.quadraticCurveTo(r, h * 0.85, 0, h); s.quadraticCurveTo(-r, h * 0.85, -r, h * 0.55); s.lineTo(-r, 0);
  return s;
};

export function buildWorld(scene, sentuh, pemain) {
  const b = new Builder();
  const di = (nama, fn) => { const t = TEMPAT[nama]; b.at(t.x, t.z, t.rot, fn, tinggi(t.x, t.z), t.sx, t.sz); };
  const put = (mesh, x, y, z, ry = 0, rx = 0) => { // tulisan, di ruang lokal bangunan
    const local = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')).setPosition(x, y, z);
    mesh.applyMatrix4(local.premultiply(b.m));
    scene.add(mesh);
  };
  const win = (x, y, w, h, z, trim = M.white, shut = null) => {
    b.box(trim, w + 0.24, h + 0.24, 0.1, x, y - 0.12, z);
    b.box(shut || M.glass, w, h, 0.14, x, y, z);
    if (shut) { b.box(M.black, 0.05, h, 0.17, x, y, z); return; }
    b.box(trim, 0.07, h, 0.18, x, y, z); b.box(trim, w, 0.07, 0.18, x, y + h * 0.62, z);
  };
  const archWin = (f, x, y, w, h, z, trim) => {
    b.shape(trim, f(w + 0.3, h + 0.2), 0.08, x, y - 0.1, z);
    b.shape(M.glass, f(w, h), 0.12, x, y, z);
    b.box(trim, 0.07, h * 0.92, 0.16, x, y, z + 0.06); b.box(trim, w, 0.07, 0.16, x, y + h * 0.5, z + 0.06);
  };
  const row = (n, span, fn) => { for (let i = 0; i < n; i++) fn(n === 1 ? 0 : -span / 2 + (span * i) / (n - 1)); };
  const body = (mat, w, d, h, x = 0, z = 0) => {
    b.box(mat, w, h, d, x, 0, z); b.box(M.plinth, w + 0.12, 0.7, d + 0.12, x, 0, z); b.solid(w, d, x, z, true);
  };

  // Kantor pusat tambang, 1916
  di('kantor', () => {
    body(M.white, 46, 11, 5);
    b.hip(M.roofBrown, 46, 11, 4, 5, 1);
    body(M.white, 16, 14.4, 8.6);
    b.hip(M.roofBrown, 16, 14.4, 4.6, 8.6, 1);
    b.box(M.white, 5, 19, 5, 0, 0, 5.2); b.solid(5, 5, 0, 5.2);
    b.box(M.grey, 5.5, 0.35, 5.5, 0, 18.8, 5.2);
    b.at(0, 5.2, 0, () => b.hip(M.roofBrown, 5, 5, 4.4, 19.1, 0.7));
    archWin(arch, 0, 5.2, 2.2, 3, 7.72, M.grey);
    win(0, 10, 1, 1.5, 7.72, M.grey); win(0, 12.6, 1, 1, 7.72, M.grey); archWin(arch, 0, 15, 1.4, 2, 7.72, M.grey);
    for (const s of [-1, 1]) {
      for (const x of [4, 6.4]) { win(s * x, 1.3, 1.1, 1.9, 7.22, M.grey); win(s * x, 5.4, 1.1, 1.9, 7.22, M.grey); }
      for (let x = 9.8; x < 22.5; x += 2.5) win(s * x, 1.3, 1.2, 2, 5.52, M.grey);
      for (const z of [-3, 0, 3]) b.at(0, 0, s * E, () => win(z, 1.3, 1.2, 2, 23.02, M.grey));
      b.box(M.white, 0.5, 3.4, 0.5, s * 3.4, 0, 10.6); b.round(0.4, s * 3.4, 10.6);
    }
    b.box(M.grey, 8, 0.8, 4.4, 0, 3.4, 9); b.box(M.maroon, 1.9, 2.7, 0.16, 0, 0, 7.72);
    put(sign('KANTOR TAMBANG OMBILIN', { w: 6.4, h: 0.7 }), 0, 3.95, 11.24);
  });

  // Societeit Glück Auf, 1910
  di('gluckauf', () => gluckauf(b, put, win, archWin));

  // Gereja Santa Barbara
  di('gereja', () => {
    body(M.brickWhite, 9, 20, 6.4);
    b.gable(M.roofZinc, 9, 19.6, 5.4, 6.4, 0.5);
    for (const z of [-10, 9.7]) b.shape(M.brickWhite, [[-4.6, 6.2], [4.6, 6.2], [0, 12.6]], 0.3, 0, 0, z);
    archWin(lancet, 0, 6.3, 1.5, 3.2, 10, M.maroon);
    for (const s of [-1, 1]) {
      archWin(lancet, s * 3.2, 1.8, 1.1, 3, 10, M.maroon);
      b.box(M.white, 0.4, 6.6, 0.4, s * 4.5, 0, 10);
      b.at(0, 0, s * E, () => row(5, 15, (x) => { archWin(lancet, x, 1.7, 1.3, 3.2, 4.52, M.maroon); b.box(M.white, 0.25, 6, 0.25, x + 1.9, 0, 4.6); }));
    }
    b.box(M.brickWhite, 3.4, 3, 2.6, 0, 0, 11.2); b.solid(3.4, 2.6, 0, 11.2);
    b.at(0, 11.2, 0, () => b.gable(M.roofZinc, 3.4, 2.7, 2, 3, 0.35));
    b.shape(M.brickWhite, [[-1.7, 3], [1.7, 3], [0, 5]], 0.2, 0, 0, 12.4);
    archWin(lancet, 0, 0.1, 1.4, 2.7, 12.5, M.maroon);
    b.box(M.black, 0.12, 1.7, 0.12, 0, 12.3, 9.8); b.box(M.black, 0.8, 0.12, 0.12, 0, 13.3, 9.8);
    b.box(M.brickWhite, 1.3, 1.9, 1.3, 0, 11, -1); b.box(M.maroon, 1.4, 0.8, 0.7, 0, 11.7, -1);
    b.at(0, -1, 0, () => b.hip(M.roofZinc, 1.3, 1.3, 2, 12.9, 0.3));
    for (const s of [-1, 1]) { b.box(M.white, 5, 0.9, 0.2, s * 5.2, 0, 13.4); b.solid(5, 0.3, s * 5.2, 13.4); }
  });

  // Koperasi Ons Belang, 1920
  di('koperasi', () => {
    body(M.white, 20, 15, 7.6);
    b.hip(M.roofZinc, 20, 15, 3.4, 7.6, 0.8);
    b.box(M.grey, 20.2, 0.3, 15.2, 0, 3.8, 0);
    b.box(M.white, 8, 2.6, 0.7, 0, 7.4, 7.3);
    b.shape(M.white, [[-4, 10], [4, 10], [2.6, 11.4], [1, 12.6], [0.6, 13.2], [-0.6, 13.2], [-1, 12.6], [-2.6, 11.4]], 0.7, 0, 0, 6.95);
    b.shape(M.grey, [[-4.1, 9.9], [-2.7, 11.5], [-1, 12.75], [-0.6, 13.4], [0.6, 13.4], [1, 12.75], [2.7, 11.5], [4.1, 9.9], [3.8, 9.9], [2.5, 11.2], [0.8, 12.5], [-0.8, 12.5], [-2.5, 11.2], [-3.8, 9.9]], 0.2, 0, 0, 7.6);
    archWin(arch, 0, 8.3, 1.6, 2, 7.68, M.grey);
    for (const r of [0, E, W]) b.at(0, 0, r, () => row(r ? 4 : 5, r ? 11 : 15.6, (x) => {
      const z = r ? 10.02 : 7.52;
      win(x, 4.8, 2.5, 1.5, z, M.white); for (const k of [-0.62, 0.62]) b.box(M.white, 0.09, 1.5, 0.18, x + k, 4.8, z); for (let k = 0; k < 4; k++) b.box(M.dadu, 0.45, 0.22, 0.12, x + (r ? 1.8 : 1.95), 4.3 + k * 0.75, z);
      if (r || Math.abs(x) > 0.5) archWin(arch, x, 0.1, 2.5, 3.1, z, M.white);
    }));
    b.box(M.maroon, 2.2, 2.9, 0.2, 0, 0, 7.55);
    put(sign('KOPERASI  “ONS BELANG”', { w: 7.6, h: 0.7 }), 0, 4.0, 7.75);
  });

  // Stasiun, peron, dan rel
  di('stasiun', () => stasiun(b, put, win));
  makItam(b, put, -73.4, 139.4, Math.atan2(23, 70));
  for (let i = 0; i < 4; i++) wagon(b, -58.6 + i * 2.25, 185.4 + i * 7.3, Math.atan2(-42, 13));

  // Tiga silo
  for (const [x, z, h] of [[-223.5, -179, 32], [-231, -194.2, 34], [-238.7, -209.7, 36]]) b.at(0, 0, 0, () => {
    b.cyl(M.concrete, 7.1, 7.1, h, x, 0, z, 32); b.cyl(M.grey, 7.4, 7.4, 0.6, x, h, z, 32);
    b.box(M.rust, 3, 2.2, 3, x, h + 0.6, z); b.at(x, z, 1.1, () => b.box(M.black, 1.3, 2.4, 0.3, 0, 0, 7.05));
    b.round(7.3, x, z, true);
  }, tinggi(-231, -194));
  // Ban berjalan dari silo ke bekas pabrik pemilahan
  b.at(-271, -231, Math.atan2(42, -64), () => {
    b.box(M.rust, 78, 1.8, 2.2, 0, 27, 0, 0, 0, -0.27);
    for (const [x, h] of [[-14, 30.5], [10, 24]]) for (const s of [-1, 1]) {
      b.box(M.rust, 0.4, h + 6, 0.4, x + 1.2, -6, s); b.box(M.rust, 0.4, h + 6, 0.4, x - 1.2, -6, s);
      for (let y = 2; y < h - 3; y += 4) b.box(M.rust, 3.6, 0.2, 0.2, x, y + 1, s, 0, 0, s * 0.7);
      b.solid(3, 2.6, x, 0);
    }
  }, tinggi(-231, -194));

  // Masjid Agung Nurul Islam
  di('masjid', () => masjid(b, put, archWin));

  // Lubang Mbah Soero dan galeri Info Box
  di('soero', () => {
    const s = new THREE.Shape([[-4, 0], [-4, 5.4], [4, 5.4], [4, 0]].map(([x, y]) => new THREE.Vector2(x, y)));
    s.holes.push(new THREE.Path(arch(3.2, 3.9).getPoints(12)));
    b.shape(M.stone, s, 1.4, 0, 0, 0);
    b.box(M.black, 3.4, 4, 0.2, 0, 0, -5);
    for (const z of [-0.6, -2.4, -4.2]) { for (const k of [-1.35, 1.35]) b.box(M.wood, 0.28, 3.1, 0.28, k, 0, z); b.box(M.wood, 3.2, 0.3, 0.3, 0, 3.1, z); }
    for (const k of [-1.6, 1.6]) b.box(M.stone, 0.3, 4, 5.4, k, 0, -2.5);
    b.box(M.stone, 3.4, 0.2, 5.4, 0, 3.8, -2.5);
    row(9, 2.8, (x) => b.box(M.iron, 0.06, 2.9, 0.06, x, 0, 0.5)); b.box(M.iron, 3.1, 0.08, 0.08, 0, 1.5, 0.5);
    b.solid(9, 6, 0, -1.6, true); b.box(M.stone, 9.4, 0.4, 7, 0, 5.4, -2.2); for (const k of [-3.4, 3.4]) b.box(M.stone, 2, 5.4, 5.6, k, 0, -2.6);
    for (const k of [-0.45, 0.45]) b.box(M.iron, 0.08, 0.1, 13, k, 0.03, 5);
    put(sign('LUBANG TAMBANG MBAH SOERO', { w: 6.6, h: 0.6, bg: '#8f2a22', fg: '#fff' }), 0, 4.7, 1.45);
  });
  b.at(191, -266, 0.376, () => statue(b, 0, 0), tinggi(191, -266));
  di('infobox', () => {
    body(M.brickWhite, 11, 6, 6.6);
    for (const y of [3.1, 6.4]) b.box(M.black, 11.3, 0.4, 6.15, 0, y, 0);
    for (const x of [-5.4, -1.85, 1.85, 5.4]) for (const z of [-2.95, 2.95]) b.box(M.black, 0.35, 6.7, 0.2, x, 0, z);
    for (const x of [-3.6, 0, 3.6]) { win(x, 4.1, 1.4, 1.2, 3.02, M.black); b.box(M.black, 1.9, 0.08, 0.42, x, 5.55, 3.3, 0, 0.5); }
    for (const x of [-3.6, 3.6]) win(x, 0.9, 1.4, 1.7, 3.02, M.black);
    b.box(M.glass, 2.2, 2.5, 0.14, 0, 0, 3); b.box(M.black, 4.6, 0.18, 1, 0, 2.85, 3.5); for (const x of [-2.1, 2.1]) b.box(M.black, 0.1, 2.85, 0.05, x, 0, 3.95);
    put(sign('GALERI INFO BOX', { w: 4.4, h: 0.45, bg: '#23211f', fg: '#e8b63a' }), 0, 3.3, 4.02);
  });

  museum(b, put, win, archWin, body, row);

  // Taman Segitiga di depan kantor
  b.at(-68, -200, 0, () => { b.cyl(M.stone, 3.2, 3.4, 1.2, 0, -0.5, 0, 20); b.round(3.4, 0, 0, true); tree(b, 0, 0, 1.7); }, tinggi(-68, -200));
  for (const [x, z, r] of [[-76, -222, 0.3], [-64, -224, 0.3], [-74, -190, 1.8], [-66, -180, 1.8]]) b.at(x, z, r, () => {
    b.box(M.wood, 1.8, 0.08, 0.5, 0, 0.45, 0); b.box(M.wood, 1.8, 0.45, 0.07, 0, 0.6, -0.25);
    for (const k of [-0.7, 0.7]) b.box(M.iron, 0.08, 0.45, 0.45, k, 0, 0); b.solid(1.8, 0.6);
  }, tinggi(x, z));

  bangunKota(scene, b, sentuh);
  kawasan(b, put, scene);

  // Papan informasi
  const flags = [];
  const flagGeo = new THREE.OctahedronGeometry(0.13).scale(1, 1.5, 1);
  const flagMat = new THREE.MeshBasicMaterial({ color: '#d9a12b' });
  wisataBaru(b, put); gerbongMakItam(b, put, scene, sentuh, pemain); rambuJalan(b, put);
  for (const p of POINTS) {
    b.at(p.x, p.z, p.rot, () => {
      for (const s of [-0.4, 0.4]) b.box(M.iron, 0.07, 0.95, 0.07, s, 0, 0);
      b.box(M.iron, 1.2, 0.06, 0.8, 0, 0.98, 0, 0, 0.6);
      b.solid(1.1, 0.5);
      put(sign(p.judul, { w: 1.1, h: 0.7, draw: (g, w, h) => {
        g.fillStyle = '#8f2a22'; g.fillRect(0, 0, w, 90);
        g.fillStyle = '#2b2927'; g.textAlign = 'left'; let px = 104;
        do { px -= 4; g.font = `700 ${px}px "Zilla Slab", serif`; } while (g.measureText(p.judul).width > w - 110);
        g.fillText(p.judul, 55, 185); g.font = '600 52px "Source Sans 3", sans-serif'; g.fillText(p.masa, 55, 275);
        g.fillStyle = '#b9b0a0'; for (let i = 0; i < 5; i++) g.fillRect(55, 350 + i * 54, i === 4 ? w * 0.5 : w - 110, 14);
      } }), 0, 1.055, 0.02, 0, -Math.PI / 2 + 0.6);
    }, tinggi(p.x, p.z));
    const f = new THREE.Mesh(flagGeo, flagMat);
    f.position.set(p.x, tinggi(p.x, p.z) + 2.5, p.z); f.userData.id = p.id; scene.add(f); flags.push(f);
  }

  b.build(scene);
  return { boxes: b.boxes, circles: b.circles, kena: (x, z, r) => b.kena(x, z, r), flags };
}

function makItam(b, put, x, z, rot) {
  b.at(x, z, rot, () => { // 0-10-0T hitam
    b.box(M.iron, 2.3, 0.35, 10, 0, 1, 0);
    b.cyl(M.iron, 0.78, 0.78, 5.6, 0, -0.55, 1.9, 24, Math.PI / 2);
    b.cyl(M.iron, 0.84, 0.84, 0.35, 0, 2.08, 4.7, 24, Math.PI / 2);
    b.cyl(M.iron, 0.2, 0.26, 1, 0, 2.9, 4, 12); b.cyl(M.iron, 0.36, 0.36, 0.55, 0, 2.95, 2.2, 14);
    for (const s of [-1, 1]) {
      b.box(M.iron, 0.55, 1.35, 4.6, s * 1.02, 1.35, 0.9);
      for (let i = 0; i < 5; i++) { b.cyl(M.iron, 0.5, 0.5, 0.14, s * 0.62, 0.65, -2.6 + i * 1.3, 18, 0, Math.PI / 2); b.cyl(M.red, 0.16, 0.16, 0.2, s * 0.64, 0.62, -2.6 + i * 1.3, 10, 0, Math.PI / 2); }
      b.box(M.nickel, 0.08, 0.12, 5.2, s * 0.8, 0.6, 0); b.box(M.iron, 0.45, 0.6, 1.1, s * 1.05, 0.55, 3.9);
    }
    for (const s of [-1.12, 1.12]) for (const [k, w] of [[-4.6, 0.5], [-1.9, 0.5]]) b.box(M.iron, 0.08, 2.2, w, s, 1.35, k);
    for (const s of [-1.12, 1.12]) b.box(M.iron, 0.08, 1.1, 3, s, 1.35, -3.2);
    b.box(M.iron, 2.3, 2.2, 0.08, 0, 1.35, -1.7); b.box(M.iron, 2.3, 1.2, 0.08, 0, 1.35, -4.85); b.box(M.iron, 2.7, 0.12, 3.7, 0, 3.5, -3.25);
    for (const k of [5, -5]) { b.box(M.red, 2.4, 0.45, 0.2, 0, 0.9, k); for (const s of [-0.8, 0.8]) b.cyl(M.iron, 0.2, 0.2, 0.4, s, 0.93, k + Math.sign(k) * 0.25, 12, Math.PI / 2); }
    b.add(M.lamp, new THREE.SphereGeometry(0.16, 10, 8), 0, 3.05, 4.95);
    put(sign('E 10 60', { w: 0.9, h: 0.26, bg: '#201f1e', fg: '#d8b25a' }), 0, 1.7, 5.06 - 0.17);
    for (const s of [-1, 1]) put(sign('E 10 60', { w: 1, h: 0.28, bg: '#201f1e', fg: '#d8b25a' }), s * 1.17, 2, -3.2, s * E);
    b.solid(2.6, 10.6, 0, 0, true);
  }, tinggi(x, z) + 0.06);
}

function wagon(b, x, z, rot) {
  b.at(x, z, rot, () => {
    b.box(M.rust, 6.6, 1.5, 2.3, 0, 1.1, 0); b.box(M.black, 6.3, 0.2, 2, 0, 2.5, 0); b.box(M.iron, 7, 0.25, 1.8, 0, 0.85, 0);
    for (let i = 0; i < 26; i++) b.add(M.black, new THREE.IcosahedronGeometry(0.3 + rnd() * 0.25, 0), -2.8 + rnd() * 5.6, 2.7 + rnd() * 0.15, -0.75 + rnd() * 1.5);
    for (const k of [-2, 2]) for (const s of [-0.62, 0.62]) b.cyl(M.iron, 0.42, 0.42, 0.12, k, 0.56, s, 14, Math.PI / 2);
    b.solid(7.2, 2.6);
  }, tinggi(x, z) + 0.06);
}

function statue(b, x, z) {
  b.box(M.black, 5, 0.8, 2.6, x, 0, z); b.solid(5.2, 2.8, x, z, true);
  const m = M.grey, man = (dx, lean) => {
    for (const s of [-0.13, 0.13]) b.cyl(m, 0.09, 0.08, 0.85, x + dx + s, 0.8, z, 8);
    b.cyl(m, 0.23, 0.18, 0.7, x + dx, 1.6, z, 10); b.add(m, new THREE.SphereGeometry(0.15, 12, 10), x + dx, 2.47, z);
    b.cyl(m, 0.12, 0.24, 0.1, x + dx, 2.55, z, 12);
    for (const s of [-1, 1]) b.cyl(m, 0.055, 0.05, 0.7, x + dx + s * 0.3, 1.55, z + 0.12, 8, lean, s * 0.2);
    b.box(M.iron, 0.42, 0.05, 0.12, x + dx, 0.86, z + 0.06);
  };
  man(-1.8, -0.2); man(-0.9, -0.6); man(0, -0.6);
  b.box(M.iron, 1.5, 0.75, 1, x + 1.4, 1.15, z); b.box(M.black, 1.3, 0.12, 0.8, x + 1.4, 1.9, z);
  for (const k of [-0.45, 0.45]) for (const s of [-0.5, 0.5]) b.cyl(M.iron, 0.2, 0.2, 0.08, x + 1.4 + k, 0.96, z + s, 12, Math.PI / 2);
}

function museum(b, put, win, archWin, body, row) {
  const di = (nama, fn) => { const t = TEMPAT[nama]; b.at(t.x, t.z, t.rot, fn, tinggi(t.x, t.z), t.sx, t.sz); };
  di('gerbang', () => {
    for (const s of [-1, 1]) { // tembok putih berlis hitam dengan jendela lengkung di kiri kanan jalan masuk
      const t = new THREE.Shape([[-1.5, 0], [-1.5, 3.4], [-1.1, 3.4], [-0.9, 3.8], [0.9, 3.8], [1.1, 3.4], [1.5, 3.4], [1.5, 0]].map(([x, y]) => new THREE.Vector2(x, y)));
      b.shape(M.white, t, 0.5, s * 4.6, 0, -0.25); b.shape(M.black, arch(1.2, 1.9), 0.56, s * 4.6, 0.6, -0.28); b.solid(3, 0.6, s * 4.6, 0); b.box(M.black, 3.2, 0.16, 0.7, s * 4.6, 3.35, 0); b.box(M.plinth, 3.1, 0.5, 0.6, s * 4.6, 0, 0);
    }
    b.box(M.black, 6.4, 0.12, 0.12, 0, 3.6, 0); b.box(M.black, 6.4, 0.12, 0.12, 0, 4.5, 0);
    put(sign('MUSEUM GOEDANG RANSOEM', { w: 6.2, h: 0.7, bg: '#fbfaf5', fg: '#a32a26' }), 0, 4.1, 0.1); put(sign('MUSEUM GOEDANG RANSOEM', { w: 6.2, h: 0.7, bg: '#fbfaf5', fg: '#a32a26' }), 0, 4.1, -0.1, N);
  });

  // Bangunan utama, bisa dimasuki. Lokal: 30 x 15 m, pintu di +z.
  di('ransoem', () => {
    const holes = [-12, -8.5, -5].concat([5, 8.5, 12]).map((x) => ({ x, w: 1.5, y: 1.1, h: 2.4 }));
    b.wall(M.white, 30, 6, 0.4, 7.3, [...holes, { x: 0, w: 3, y: 0, h: 3.4 }]);
    b.wall(M.white, 30, 6, 0.4, -7.3, [-12, -8.5, -5].map((x) => ({ x, w: 1.5, y: 1.1, h: 2.4 })));
    for (const s of [-1, 1]) b.at(0, 0, s * E, () => {
      b.wall(M.white, 15, 6, 0.4, 14.8, [-4, 0, 4].map((x) => ({ x, w: 1.4, y: 2.6, h: 1.8 })));
      b.shape(M.white, [[-7.5, 6], [7.5, 6], [0, 10]], 0.4, 0, 0, 14.6);
      for (const x of [-4, 0, 4]) for (const k of [-0.45, 0, 0.45]) b.box(M.iron, 0.05, 1.8, 0.05, x + k, 2.6, 14.8);
    });
    for (const h of holes) for (const z of [7.3, ...(h.x < 0 ? [-7.3] : [])]) for (const k of [-0.5, 0, 0.5]) b.box(M.iron, 0.05, 2.4, 0.05, h.x + k, 1.1, z);
    for (const s of [-1, 1]) { b.box(M.plinth, 13.4, 0.8, 0.06, s * 8.25, 0, 7.53); b.box(M.plinth, 13.4, 0.8, 0.06, s * 8.25, 0, 7.07); b.box(M.maroon, 1.4, 3.3, 0.1, s * 2.25, 0, 7.6); }
    b.box(M.plinth, 29.2, 0.8, 0.06, 0, 0, -7.07); for (const s of [-1, 1]) b.box(M.plinth, 0.06, 0.8, 14.2, s * 14.57, 0, 0);
    b.box(M.floor, 29.6, 0.06, 14.8, 0, 0.055, 0); b.box(M.stone, 4, 0.09, 1.6, 0, 0.02, 8.2);
    b.at(0, 0, E, () => b.gable(M.roofMerah, 15, 30, 4, 6, 0.8));
    b.box(M.woodDark, 20, 1.5, 3.4, 0, 9.3, 0); b.at(0, 0, E, () => b.gable(M.roofKarat, 3.4, 20, 0.9, 10.8, 0.6)); // lubang udara di bubungan
    // Muka jalan: jendela kecil di bawah atap, teras beratap gelap di atas tiang hitam
    for (let x = -13; x < 14; x += 2) b.box(M.black, 1.3, 0.75, 0.06, x, 4.95, -7.53);
    for (const x of [-12, -8.5, -5, 5, 8.5, 12]) { b.box(M.grey, 1.9, 2.8, 0.06, x, 0.9, -7.53); b.box(M.maroon, 1.5, 2.4, 0.1, x, 1.1, -7.55); b.box(M.black, 0.06, 2.4, 0.14, x, 1.1, -7.55); }
    b.box(M.plinth, 30, 0.8, 0.08, 0, 0, -7.53); b.box(M.maroon, 2.6, 3, 0.1, 0, 0, -7.55);
    b.poly(M.roofBrown, [[15, 3.2, -9.9], [-15, 3.2, -9.9], [-15, 4.3, -7.5], [15, 4.3, -7.5]]);
    for (let x = -14.5; x < 15; x += 4.14) { b.box(M.black, 0.18, 3.3, 0.18, x, 0, -9.6); b.box(M.black, 0.1, 0.1, 1.3, x, 2.9, -9.1, 0, 0.7); b.round(0.15, x, -9.6); }
    for (let x = -12; x <= 12; x += 4) {
      b.box(M.wood, 0.2, 0.26, 14.6, x, 5.9, 0); b.box(M.wood, 0.18, 3.6, 0.18, x, 6, 0);
      for (const s of [-1, 1]) b.box(M.wood, 0.18, 0.2, 8.1, x, 7.72, s * 3.6, 0, s * 0.49);
    }
    put(sign('DAPUR UMUM · GOEDANG RANSOEM', { w: 6.2, h: 0.62 }), 0, 4.2, 7.52);

    // Tujuh periuk
    const pots = [[-12, -3.6], [-9, -3.6], [-6, -3.6], [-3, -3.6], [-12, 0], [-9, 0], [-6, 0]];
    for (const [x, z] of pots) {
      b.cyl(M.iron, 0.74, 0.7, 0.62, x, 0.06, z, 28); b.cyl(M.iron, 0.8, 0.8, 0.07, x, 0.66, z, 28);
      b.cyl(M.iron, 0.66, 0.66, 0.3, x, 0.72, z, 28); b.cyl(M.nickel, 0.7, 0.7, 0.06, x, 1.02, z, 28);
      b.add(M.nickel, new THREE.SphereGeometry(0.66, 24, 8, 0, 7, 0, 1.57).scale(1, 0.2, 1), x, 1.07, z);
      b.box(M.iron, 0.34, 0.06, 0.06, x, 1.24, z);
      b.cyl(M.iron, 0.08, 0.12, 2.5, x + 0.95, 0.06, z - 0.7, 10); b.box(M.iron, 1.25, 0.12, 0.12, x + 0.45, 2.5, z - 0.35, 0.63);
      b.cyl(M.iron, 0.13, 0.13, 0.08, x, 2.35, z, 12, Math.PI / 2); b.box(M.iron, 0.025, 1.15, 0.025, x, 1.25, z);
      b.cyl(M.iron, 0.17, 0.17, 0.05, x + 0.95, 1, z - 0.55, 12, Math.PI / 2);
    }
    // Pagar mengikuti bentuk L deretan periuk
    const rail = (x0, z0, x1, z1) => {
      const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0), x = (x0 + x1) / 2, z = (z0 + z1) / 2;
      for (const y of [0.5, 0.95]) b.box(M.iron, w + 0.06, 0.05, d + 0.06, x, y, z);
      const n = Math.max(1, Math.round((w + d) / 1.5));
      for (let i = 0; i <= n; i++) b.box(M.iron, 0.06, 1, 0.06, x0 + ((x1 - x0) * i) / n, 0, z0 + ((z1 - z0) * i) / n);
      b.solid(w + 0.1, d + 0.1, x, z);
    };
    rail(-13.6, -5.4, -1.4, -5.4); rail(-13.6, -5.4, -13.6, 1.6); rail(-13.6, 1.6, -4.4, 1.6); rail(-4.4, 1.6, -4.4, -1.8); rail(-4.4, -1.8, -1.4, -1.8); rail(-1.4, -1.8, -1.4, -5.4);
    b.solid(12, 3.6, -7.5, -3.6); b.solid(9, 3.4, -9, -0.1);

    // Meja jatah makan
    b.box(M.wood, 1.2, 0.1, 4.6, 9.4, 0.85, 3.4); b.solid(1.2, 4.6, 9.4, 3.4);
    for (const x of [-0.5, 0.5]) for (const z of [-2.1, 2.1]) b.box(M.wood, 0.1, 0.85, 0.1, 9.4 + x, 0, 3.4 + z);
    const items = [['1.375 g beras', M.rice, 0.3, 0.26], ['125 g ikan asin', M.fish, 0.13, 0.08], ['250 g sayur', M.veg, 0.2, 0.16], ['125 g lepeh-lepeh', M.cake, 0.12, 0.09]];
    items.forEach(([t, m, r, h], i) => {
      const z = 1.7 + i * 1.13;
      b.cyl(M.nickel, 0.4, 0.3, 0.06, 9.4, 0.95, z, 24);
      b.add(m, new THREE.SphereGeometry(r, 16, 8, 0, 7, 0, 1.57).scale(1, h / r, 1), 9.4, 1.0, z);
      put(sign(t, { w: 0.8, h: 0.15 }), 8.78, 0.82, z, W);
    });

    // Nisan bernomor (ilustrasi, tanpa nomor)
    b.box(M.black, 1.6, 0.35, 5.4, 13.4, 0.06, -3.4); b.solid(1.6, 5.4, 13.4, -3.4);
    for (let i = 0; i < 5; i++) b.at(13.5, -5.4 + i, W, () => b.shape(M.concrete, arch(0.55, 0.85), 0.12, 0, 0.41, 0));
    put(sign('Nama mereka tidak dicatat.\nYang tersisa hanya nomor.', { w: 5.2, h: 1.15, bg: '#201f1e', fg: '#efe2ba', font: 500 }), 14.55, 2.0, -3.4 + 0, W);

    // Linimasa di dinding belakang
    put(sign('', { w: 11, h: 2.75, bg: '#f3eee1', draw: (g, w, h) => {
      g.textAlign = 'left'; g.font = '700 34px "Zilla Slab", serif'; g.fillText('SAWAHLUNTO DARI MASA KE MASA', 34, 40);
      g.fillRect(34, 131, w - 68, 5);
      LINIMASA.forEach(([y, t], i) => {
        const x = 34 + (i * (w - 68)) / 8;
        g.fillStyle = '#8f2a22'; g.fillRect(x, 121, 10, 25); g.font = '700 36px "Zilla Slab", serif'; g.fillText(y, x, 98);
        g.fillStyle = '#2b2927'; g.font = '600 21px "Source Sans 3", sans-serif'; t.split('\n').forEach((l, k) => g.fillText(l, x, 172 + k * 26));
      });
    } }), 6, 2.6, -7.05);
  });

  // Rumah tungku 1894, sisi depan terbuka ke barat
  di('tungku', () => {
    b.wall(M.white, 15, 6.4, 0.4, -5.8, [-4.5, 0, 4.5].map((x) => ({ x, w: 1.6, y: 1.6, h: 2.6 })));
    for (const s of [-1, 1]) b.at(0, 0, s * E, () => b.wall(M.white, 12, 6.4, 0.4, 7.3, [{ x: 0, w: 1.8, y: 1.6, h: 2.6 }]));
    b.at(0, 0, E, () => b.gable(M.roofZinc, 12, 15, 3.2, 6.4, 0.7));
    for (const s of [-1, 1]) b.at(0, 0, s * E, () => {
      const st = [[-6, 6.4]]; for (let i = 0; i < 6; i++) st.push([-6 + i, 7 + i * 0.58], [-5 + i, 7 + i * 0.58]);
      b.shape(M.white, [...st, ...st.map(([x, y]) => [-x, y]).reverse()], 0.4, 0, 0, 7.15);
    });
    for (const x of [-7.2, 0, 7.2]) { b.box(M.black, 0.3, 6.4, 0.3, x, 0, 5.7); b.round(0.3, x, 5.7); }
    b.box(M.black, 15, 0.35, 0.3, 0, 6.1, 5.7);
    b.box(M.paving, 14.6, 0.05, 11.6, 0, 0.06, 0);
    b.box(M.brickWhite, 8.4, 4.9, 4.8, 0, 0, -1.8); b.solid(8.4, 4.8, 0, -1.8);
    for (const x of [-4.2, 0, 4.2]) b.box(M.black, 0.36, 5.1, 0.24, x, 0, 0.66);
    for (const s of [-1, 1]) {
      b.shape(M.black, [[-2.1, 5], [2.1, 5], [2.1, 5.35], [0, 5.75], [-2.1, 5.35]], 0.24, s * 2.1, 0, 0.55);
      put(sign('1894', { w: 0.62, h: 0.3, bg: '#201f1e', fg: '#fff' }), s * 2.1, 5.32, 0.82);
      b.box(M.black, 4, 0.26, 0.16, s * 2.1, 3.28, 0.68);
      for (const k of [-1, 1]) {
        b.cyl(M.iron, 0.74, 0.74, 0.22, s * 2.1 + k * 0.95, 4.15, 0.7, 28, Math.PI / 2);
        b.box(M.iron, 0.1, 0.5, 0.1, s * 2.1 + k * 0.95, 4, 0.86);
        b.box(M.black, 0.6, 1.5, 0.12, s * 2.1 + k * 0.85, 0.1, 0.6);
      }
      b.box(M.iron, 2.5, 0.95, 0.2, s * 2.1, 2.28, 0.66);
      for (let r = 0; r < 4; r++) row(8, 2.1, (x) => b.cyl(M.black, 0.09, 0.09, 0.05, s * 2.1 + x + (r % 2) * 0.12 - 0.06, 2.42 + r * 0.22, 0.78, 8, Math.PI / 2));
    }
    put(sign('RÖHRENDAMPFKESSELFABRIK', { w: 3.4, h: 0.2, bg: '#201f1e', fg: '#fff' }), -2.1, 3.41, 0.78);
    put(sign('D.R. PATENTE. No 13449 & 42321.', { w: 3.4, h: 0.2, bg: '#201f1e', fg: '#fff' }), 2.1, 3.41, 0.78);
    b.box(M.black, 8.8, 0.12, 1.2, 0, 2, 1.25); b.box(M.iron, 8.8, 0.05, 0.05, 0, 2.95, 1.8);
    for (const x of [-4.3, 0, 4.3]) { b.box(M.iron, 0.06, 3, 0.06, x, 0, 1.8); b.round(0.12, x, 1.8); }
    for (const z of [0.85, 1.65]) b.box(M.iron, 2.7, 0.14, 0.06, -5.55, 0.98, z, 0, 0, 0.785);
    for (let i = 0; i < 8; i++) b.box(M.iron, 0.24, 0.05, 0.8, -4.7 - i * 0.24, 1.8 - i * 0.24, 1.25);
  });
  { const t = TEMPAT.tungku; b.at(t.x, t.z, t.rot, () => { b.cyl(M.white, 0.9, 1.3, 22, 11, 0, 3, 8); b.cyl(M.grey, 1.1, 1.1, 0.5, 11, 21.6, 3, 8); b.round(1.5, 11, 3, true); }, tinggi(t.x, t.z)); }
}

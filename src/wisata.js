import * as THREE from 'three';
import { M, bahan, sign } from './materials.js';
import { tinggi } from './kota.js';
import { dinding } from './kawasan.js';

// Objek wisata tambahan. b = pembangun geometri, put = pemasang papan nama.
export function wisataBaru(b, put) {
  let hijau = bahan('#17805f'),
    toska = bahan('#3fa79a'),
    merahTua = bahan('#c0392f'),
    tulisan = (e, t, r, a, o, s = {}, c = 0) => put(sign(e, { w: t, h: r, ...s }), a, o, s.z || 0, c),
    lengkung = (e, t, r, a, o, s, c = 0.16, l = 0.12) => {
      for (let u = 0; u < 10; u++) {
        let d = ((u + 0.5) * Math.PI) / 10;
        b.box(
          e,
          (Math.hypot(a * Math.sin(d), o * Math.cos(d)) * Math.PI) / 10 + 0.05,
          c,
          l,
          t + Math.cos(d) * a,
          r + Math.sin(d) * o - c / 2,
          s,
          0,
          0,
          Math.atan((-o * Math.cos(d)) / (a * Math.sin(d))),
        );
      }
    },
    alas = (e, t, r) => {
      let a = Math.sin(r),
        o = Math.cos(r);
      return Math.max(tinggi(e, t), tinggi(e + o * 4, t - a * 4), tinggi(e - o * 4, t + a * 4));
    };
  // Rumah Pek Sin Kek: serambi tiga lengkung, putih dengan lis merah
  b.at(
    -22.3,
    55.8,
    1.904,
    () => {
      let w = 11.1;
      b.box(M.brickWhite, w, 1.3, 2.6, 0, -1.02, -1.25);
      b.box(M.ubin, w - 0.3, 0.04, 2.3, 0, 0.03, -1.2);
      b.shape(
        M.brickWhite,
        dinding(w, 5.25, [
          [-3.45, 2.6, 3.85],
          [0, 2.6, 3.85],
          [3.45, 2.6, 3.85],
        ]),
        0.45,
        0,
        0,
        -0.45,
      );
      for (let e of [-3.45, 0, 3.45]) lengkung(M.red, e, 2.55, 1.42, 1.42, 0.02);
      for (let e of [-5.2, -1.72, 1.72, 5.2]) {
        for (let t of Math.abs(e) > 4 ? [0] : [-0.21, 0.21])
          (b.box(M.brickWhite, 0.3, 2.2, 0.2, e + t, 0.25, 0.08),
            b.box(merahTua, 0.36, 0.75, 0.28, e + t, 0.25, 0.09),
            b.box(merahTua, 0.4, 0.14, 0.3, e + t, 2.4, 0.09));
        b.box(merahTua, 0.04, 1.2, 0.02, e, 1.1, 0.2);
      }
      b.solid(0.9, 0.6, -5.1, -0.1);
      b.solid(0.9, 0.6, -1.72, -0.1);
      b.solid(0.9, 0.6, 1.72, -0.1);
      b.solid(0.9, 0.6, 5.1, -0.1);
      for (let e of [-3.45, 3.45]) {
        for (let t = -1.15; t < 1.2; t += 0.2) b.box(M.red, 0.09, 1.05, 0.05, e + t, 0.3, -0.05);
        b.box(M.red, 2.5, 0.08, 0.06, e, 0.75, -0.08);
        b.solid(2.6, 0.2, e, -0.05);
      }
      b.shape(
        M.brickWhite,
        [
          [-w / 2, 5.2],
          [w / 2, 5.2],
          [w / 2, 7],
          [0.95, 8.9],
          [0.75, 9.7],
          [-0.75, 9.7],
          [-0.95, 8.9],
          [-w / 2, 7],
        ],
        0.45,
        0,
        0,
        -0.45,
      );
      for (let [e, t] of [
        [5.2, 0.16],
        [5.45, 0.1],
        [6.55, 0.1],
        [6.85, 0.16],
      ])
        b.box(merahTua, w + 0.12, t, 0.12, 0, e, 0.03);
      for (let e of [-4, -1.35, 1.35, 4])
        for (let [t, r, a, o] of [
          [0, 5.75, 2.1, 0.05],
          [0, 6.35, 2.1, 0.05],
          [-1.05, 5.75, 0.05, 0.65],
          [1.05, 5.75, 0.05, 0.65],
        ])
          b.box(merahTua, a, o, 0.08, e + t, r, 0.02);
      for (let e of [-1, 1]) {
        let t = Math.atan2(1.9, w / 2 - 0.95);
        b.box(merahTua, 5.1, 0.2, 0.55, e * 3.25, 7.86, -0.2, 0, 0, -e * t);
        b.box(merahTua, 3.4, 0.08, 0.08, e * 2.9, 7.05, 0.02);
        b.box(merahTua, 3.3, 0.08, 0.08, e * 2.8, 7.55, 0.02, 0, 0, -e * t);
        b.box(merahTua, 0.4, 1.1, 0.55, e * (w / 2), 6.8, -0.2);
      }
      b.box(merahTua, 1.75, 0.16, 0.6, 0, 9.65, -0.2);
      b.cyl(merahTua, 0.42, 0.42, 0.1, 0, 7.95, 0.05, 18, Math.PI / 2);
      b.cyl(M.black, 0.26, 0.26, 0.14, 0, 7.95, 0.05, 18, Math.PI / 2);
      b.box(M.brickWhite, w, 4.6, 0.12, 0, 0.2, -2.35);
      for (let e of [-1, 1]) b.box(M.brickWhite, 0.25, 5, 2.2, e * (w / 2 - 0.13), 0.1, -1.3);
      b.box(M.white, w, 0.2, 2.5, 0, 4.95, -1.25);
      for (let e of [-3.45, 0, 3.45]) {
        b.box(merahTua, 1.6, 2.7, 0.1, e, 0.3, -2.26);
        b.box(M.brickWhite, 1.25, 2.35, 0.12, e, 0.35, -2.25);
        b.box(merahTua, 0.06, 2.35, 0.14, e, 0.35, -2.24);
        lengkung(merahTua, e, 3, 0.75, 0.7, -2.24, 0.14, 0.1);
        b.box(M.black, 1.1, 0.45, 0.1, e, 3.02, -2.26);
      }
      tulisan('RUMAH PEK SIN KEK', 3.4, 0.42, 0, 6.15, { z: 0.06, bg: '#fffdf6', fg: '#8f2a22' });
    },
    alas(-22.3, 55.8, 1.904) - 0.22,
  );
  // Roemah Komidi, kini Pegadaian: kuning dengan lis hijau dan puncak berundak
  b.at(
    9.5,
    173.3,
    1.853,
    () => {
      let w = 13,
        z = 0.1;
      b.shape(
        M.yellow,
        dinding(w, 5, [
          [-4.1, 2.3, 3.5],
          [0, 1.9, 3.3],
          [4.1, 2.3, 3.5],
        ]),
        0.3,
        0,
        0.1,
        z,
      );
      b.box(M.bata, w + 1, 0.5, 1.6, 0, -0.45, 0.9);
      for (let [e, t, r] of [
        [-4.1, 2.3, M.woodDark],
        [0, 1.9, M.glass],
        [4.1, 2.3, M.woodDark],
      ]) {
        b.box(r, t, 3.5, 0.1, e, 0.1, z + 0.05);
        b.box(M.iron, 0.06, 3.4, 0.06, e, 0.1, z + 0.14);
        lengkung(hijau, e, 0.1 + (t === 1.9 ? 2.35 : 2.35), t / 2 + 0.25, t / 2 + 0.25, z + 0.34);
      }
      b.box(hijau, w + 0.1, 0.25, 0.1, 0, 0.1, z + 0.33);
      b.poly(M.roofKarat, [
        [-w / 2 - 0.5, 4.35, z + 1.9],
        [w / 2 + 0.5, 4.35, z + 1.9],
        [w / 2 + 0.5, 4.95, z + 0.3],
        [-w / 2 - 0.5, 4.95, z + 0.3],
      ]);
      let p = [
          [w / 2, 5],
          [w / 2, 7.4],
          [4.2, 8.3],
          [4.2, 9.3],
          [2.7, 9.3],
          [2.7, 10.2],
          [1, 10.2],
          [0.8, 11.4],
          [0, 12],
        ],
        q = p
          .map(([e, t]) => [-e, t])
          .reverse()
          .slice(1);
      b.shape(M.cream, [...p, ...q], 0.4, 0, 0, z - 0.1);
      for (let e of [-1, 1]) {
        b.box(hijau, 2.5, 0.22, 0.55, e * 5.35, 7.82, z + 0.1, 0, 0, -e * 0.373);
        b.box(hijau, 1.6, 0.2, 0.55, e * 3.45, 9.25, z + 0.1);
        b.box(hijau, 1.8, 0.2, 0.55, e * 1.85, 10.15, z + 0.1);
        b.box(hijau, 0.08, 1.5, 0.08, e * 2.2, 6.2, z + 0.34);
        b.box(hijau, 3.4, 0.1, 0.08, e * 4, 6.2, z + 0.34);
        b.box(hijau, 3.6, 0.1, 0.08, e * 3.95, 6.95, z + 0.34, 0, 0, -e * 0.42);
        b.box(M.cream, 0.75, 1.6, 0.75, e * (w / 2 - 0.1), 6.9, z);
        b.box(hijau, 0.95, 0.16, 0.95, e * (w / 2 - 0.1), 8.5, z);
        b.cyl(M.concrete, 0.02, 0.2, 0.6, e * (w / 2 - 0.1), 8.65, z, 8);
        for (let t = 0; t < 4; t++)
          (b.cyl(M.brickWhite, 0.08, 0.1, 0.6, e * (2.9 + t * 0.36), 9.42, z + 0.1, 6), b.cyl(M.brickWhite, 0.08, 0.1, 0.6, e * (1.2 + t * 0.4), 10.32, z + 0.1, 6));
      }
      b.box(hijau, 1.9, 0.18, 0.55, 0, 11.35, z + 0.1);
      b.add(M.concrete, new THREE.SphereGeometry(0.34, 12, 8), 0, 12.35, z + 0.1);
      lengkung(hijau, 0, 6.7, 1.7, 0.75, z + 0.34);
      b.box(hijau, w + 0.2, 0.24, 0.5, 0, 5.05, z + 0.12);
      tulisan('ROEMAH KOMIDI · 1917', 4, 0.5, 0, 5.75, { z: z + 0.36, bg: '#efe2ba', fg: '#0f5f45' });
      tulisan('PEGADAIAN', 3.2, 0.5, 0, 4.05, { z: z + 0.42, bg: '#17805f', fg: '#fffdf6' });
    },
    alas(9.5, 173.3, 1.853),
  );
  // Hotel Ombilin: dinding segitiga tinggi dan dua kanopi
  b.at(
    -39.9,
    -46.3,
    -1.308,
    () => {
      b.box(M.brickWhite, 11.6, 6.4, 8, -3, 0, -7);
      b.at(-3, -7, 0, () => b.gable(M.roofKarat, 11.6, 8, 4, 6.4, 0.35));
      b.shape(
        M.brickWhite,
        [
          [-6.1, 6.2],
          [6.1, 6.2],
          [6.1, 6.9],
          [0.5, 11],
          [0.35, 11.8],
          [-0.35, 11.8],
          [-0.5, 11],
          [-6.1, 6.9],
        ],
        0.35,
        -3,
        0,
        -3.05,
      );
      for (let e of [-1, 1]) b.box(M.maroon, 6.95, 0.22, 0.55, -3 + e * 3.3, 8.85, -2.88, 0, 0, -e * 0.63);
      b.box(M.maroon, 0.9, 0.2, 0.55, -3, 11.75, -2.88);
      b.box(M.maroon, 1.1, 1.5, 0.1, -3, 7.6, -2.68);
      b.box(M.woodDark, 0.8, 1.2, 0.12, -3, 7.7, -2.66);
      lengkung(M.maroon, -3, 9, 0.55, 0.5, -2.68);
      b.box(M.maroon, 12.4, 0.18, 0.3, -3, 6.15, -2.75);
      let kanopi = (e, t, r, a, o) => {
        b.at(e, t, 0, () => {
          for (let e of [-1, 1])
            for (let t of [-1, 1])
              (b.box(M.brickWhite, 0.55, 3.3, 0.55, e * (r / 2 - 0.5), 0, t * (a / 2 - 0.45)), b.solid(0.55, 0.55, e * (r / 2 - 0.5), t * (a / 2 - 0.45)));
          b.box(M.paving, r, 0.3, a, 0, -0.22, 0);
          b.gable(M.roofKarat, r, a, 2.1, 3.3, 0.7);
          for (let e of [-1, 1]) b.box(M.brickWhite, Math.hypot(r / 2 + 0.7, 2.4), 0.3, 0.14, e * (r / 4 + 0.3), 4.12, a / 2 + 0.68, 0, 0, -e * Math.atan2(2.1, r / 2));
          o &&
            b.poly(M.woodDark, [
              [-r / 2 + 0.3, 3.35, a / 2],
              [r / 2 - 0.3, 3.35, a / 2],
              [0, 5.2, a / 2],
            ]);
          b.box(M.brickWhite, r, 0.3, 0.25, 0, 3.1, a / 2);
        });
      };
      kanopi(1, 1.8, 7, 5, true);
      kanopi(-10.4, 0.4, 5.4, 3.6, false);
      for (let e of [-13, -14, -15]) b.cyl(M.nickel, 0.04, 0.06, 7, e, 0, 5.2, 6);
      tulisan('HOTEL OMBILIN · 1918', 3.6, 0.42, 1, 3.25, { z: 4.46, bg: '#fffdf6', fg: '#703a33' });
    },
    alas(-39.9, -46.3, -1.308),
  );
  // Sekolah Santa Lucia: gerbang lengkung berjeruji biru
  b.at(
    22.7,
    23.5,
    1.754,
    () => {
      b.shape(M.cream, dinding(3, 3.1, [[0, 2, 2.7]]), 0.16, -1.5, 0, 0.05);
      b.box(M.woodDark, 2.1, 2.7, 0.06, -1.5, 0, 0.06);
      lengkung(M.pasir, -1.5, 1.7, 1.15, 1.15, 0.24, 0.22);
      for (let e = -0.85; e < 0.95; e += 0.17) b.box(M.biruTua, 0.05, 2.45, 0.05, -1.5 + e, 0, 0.2);
      for (let e of [0.5, 1.3, 2]) b.box(M.biruTua, 1.9, 0.06, 0.06, -1.5, e, 0.21);
      tulisan('SEKOLAH SANTA LUCIA · 1920', 4.4, 0.38, -1.5, 3.52, { z: 1.2, bg: '#efe2ba', fg: '#2f62a0' });
    },
    alas(22.7, 23.5, 1.754),
  );
  // Gerbang terowongan Museum Tambang Batubara Ombilin
  b.at(
    -17.6,
    -197.6,
    -2.198,
    () => {
      b.shape(M.cream, dinding(5.6, 4.6, [[0, 3.4, 3.4]]), 0.5, 0, -0.3, -0.25);
      b.shape(
        M.cream,
        [
          [-2.8, 4.3],
          [2.8, 4.3],
          [1.2, 5],
          [0, 5.3],
          [-1.2, 5],
        ],
        0.5,
        0,
        0,
        -0.25,
      );
      b.box(M.concrete, 5.9, 0.16, 0.75, 0, 4.25, 0);
      for (let e of [-1, 1]) (b.box(M.black, 0.5, 5, 0.7, e * 2.9, -0.4, 0), b.solid(1.2, 0.7, e * 2.35, 0), b.solid(0.25, 3, e * 1.8, -1.7));
      for (let e = 0; e < 4; e++) lengkung(M.woodDark, 0, 1.35, 1.75, 1.75, -0.5 - e * 0.8, 0.2, 0.3);
      b.box(M.stone, 0.35, 1.9, 3, 1.85, -0.4, -1.75);
      b.box(M.stone, 0.35, 1.9, 3, -1.85, -0.4, -1.75);
      for (let e = 0; e < 8; e++) {
        let t = ((e + 0.5) * Math.PI) / 8;
        b.box(M.batuHitam, 0.8, 0.2, 3, Math.cos(t) * 1.9, 1.35 + Math.sin(t) * 1.9, -1.75, 0, 0, t - Math.PI / 2);
      }
      tulisan('MUSEUM TAMBANG\nBATUBARA OMBILIN', 3.6, 0.72, 0, 3.72, { z: 0.28, bg: '#efe2ba', fg: '#2b2927' });
    },
    tinggi(-17.6, -197.6),
  );
  // Tugu M. Yamin
  b.at(
    81,
    432,
    0.2,
    () => {
      b.cyl(M.concrete, 1.75, 1.8, 0.9, 0, -0.55, 0, 24);
      b.round(1.85, 0, 0, true);
      for (let e = 0; e < 14; e++) b.at(0, 0, (e * Math.PI) / 7, () => b.box(e % 2 ? M.black : M.brickWhite, 0.82, 0.75, 0.16, 0, -0.4, 1.78));
      b.cyl(M.leafDark, 1.4, 1.5, 0.25, 0, 0.35, 0, 18);
      b.box(M.maroon, 1.15, 0.5, 1.15, 0, 0.4, 0);
      b.box(M.brickWhite, 0.85, 3.1, 0.85, 0, 0.9, 0);
      b.box(M.maroon, 1.05, 0.16, 1.05, 0, 3.9, 0);
      b.at(0, 0, 0, () => b.hip(M.jingga, 1.5, 1.5, 0.55, 4.06, 0.15));
      b.add(M.brass, new THREE.SphereGeometry(0.16, 10, 8), 0, 4.75, 0);
      tulisan('M. YAMIN', 0.8, 0.34, 0, 2.9, { z: 0.44, bg: '#fffdf6', fg: '#703a33' });
    },
    tinggi(81, 432),
  );
  // Taman Koncek
  b.at(
    103.5,
    397,
    1.5,
    () => {
      b.cyl(M.concrete, 4.3, 4.3, 3.4, 0, -2.9, 0, 32);
      b.cyl(M.hijauDaun, 4.05, 4.05, 0.08, 0, 0.48, 0, 32);
      b.round(4.4, 0, 0, true);
      for (let e = 0; e < 32; e++) b.at(0, 0, (e * Math.PI) / 16, () => b.box(e % 2 ? M.kuning : M.black, 0.86, 0.32, 0.2, 0, 0.3, 4.3));
      b.cyl(M.biruMuda, 1.5, 1.6, 0.2, 0, 0.5, 0, 20);
      b.cyl(M.red, 1.2, 1.3, 0.2, 0, 0.7, 0, 20);
      b.cyl(M.kuning, 0.75, 1, 0.5, 0, 0.9, 0, 18);
      b.cyl(M.black, 0.8, 0.8, 0.35, 0, 1.4, 0, 18);
      b.add(toska, new THREE.SphereGeometry(0.85, 16, 12).scale(1, 0.85, 1), 0, 2.2, 0);
      b.add(M.jingga, new THREE.SphereGeometry(0.5, 16, 12), 0, 3.3, 0);
      b.cyl(M.red, 0.05, 0.3, 0.35, 0, 3.72, 0, 10);
      let e = [M.red, M.kuning, M.biruTua, M.jingga, M.hijauDaun, M.ungu];
      b.box(M.concrete, 4.4, 0.9, 0.25, 0, 0.5, 2.6);
      put(
        sign('KONCEK', {
          w: 4.2,
          h: 0.8,
          bg: '#e2dccd',
          draw: (e, t, n) => {
            e.font = `700 ${n * 0.95}px "Zilla Slab", serif`;
            [...'KONCEK'].forEach((r, i) => {
              ((e.fillStyle = ['#c0392f', '#d9a514', '#2f62a0', '#c8732f', '#5f9d58', '#7a4f9c'][i]), e.fillText(r, (t * (i + 0.75)) / 6.5, n * 0.53));
            });
          },
        }),
        0,
        0.95,
        2.74,
      );
      for (let [t, r, a] of [
        [-2.9, -1.5, 0],
        [2.9, -1.3, 1],
        [-1, -3.1, 2],
        [1.6, -3, 3],
        [3.2, 1.2, 4],
        [-3.2, 1, 5],
      ])
        (b.add(a % 2 ? M.leaf : M.leafDark, new THREE.IcosahedronGeometry(0.65, 1), t, 1, r), b.add(e[a], new THREE.IcosahedronGeometry(0.16, 0), t + 0.3, 1.65, r));
    },
    tinggi(103.5, 397),
    0.8,
    0.8,
  );
  b.at(
    -76.7,
    110.7,
    1.79,
    () => {
      for (let e of [-1.35, 1.35]) b.box(M.iron, 0.08, 3.1, 0.08, e, 0, 0);
      tulisan('KERETA RESTO MAK ITAM', 2.9, 0.6, 0, 2.8, { z: 0.05, bg: '#1f1f1f', fg: '#e8b92e' });
      b.box(M.black, 2.9, 0.6, 0.05, 0, 2.5, 0);
    },
    tinggi(-76.7, 110.7),
  );
  // Penanda tiga museum budaya
  b.at(
    -91.6,
    -170,
    1.775,
    () => {
      for (let e of [-0.55, 0.55]) b.box(M.woodDark, 0.12, 1.05, 0.9, e, 0, 0);
      b.cyl(M.wood, 0.5, 0.42, 1.9, 0, 0.2, 0, 18, 0, Math.PI / 2);
      for (let e of [-1, 1]) b.cyl(M.cream, 0.52, 0.52, 0.06, e * 0.96, 1.12, 0, 18, 0, Math.PI / 2);
      b.solid(2, 1);
    },
    tinggi(-91.6, -170),
  );
  b.at(
    -107.2,
    -207,
    -2.922,
    () => {
      for (let [e, t] of [
        [-0.7, M.red],
        [0.7, M.kuning],
      ])
        (b.cyl(M.woodDark, 0.035, 0.035, 2, e, 0, 0, 6),
          b.cyl(t, 0.05, 0.85, 0.4, e, 1.9, 0, 16),
          b.cyl(M.kuning, 0.86, 0.86, 0.05, e, 1.88, 0, 16),
          b.round(0.15, e, 0));
    },
    tinggi(-107.2, -207),
  );
  b.at(
    -105.6,
    -280.2,
    -1.152,
    () => {
      for (let e of [-0.5, 0.5]) b.box(M.wood, 0.07, 1.9, 0.07, e, 0, 0, 0, 0.12);
      b.box(M.wood, 0.07, 1.9, 0.07, 0, 0, -0.45, 0, -0.2);
      b.box(M.wood, 1.3, 0.07, 0.16, 0, 0.75, 0.1);
      put(
        sign('', {
          w: 1.25,
          h: 0.9,
          draw: (e, t, n) => {
            for (let [r, i] of [
              [0, '#9fc3d6'],
              [0.45, '#6f8f5a'],
              [0.62, '#4f6f45'],
              [0.8, '#b58a4c'],
            ])
              ((e.fillStyle = i), e.fillRect(0, n * r, t, n));
            ((e.fillStyle = '#f3c65a'), e.beginPath(), e.arc(t * 0.72, n * 0.22, n * 0.1, 0, 7), e.fill());
          },
        }),
        0,
        1.28,
        0.16,
        0,
        -0.12,
      );
      b.solid(1.4, 0.8);
    },
    tinggi(-105.6, -280.2),
  );
}

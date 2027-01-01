import { M, bahan, sign } from './materials.js';
import { tinggi } from './kota.js';

// Rambu di ujung utara Jl. A. Yani dan ujung selatan Jl. Yos Sudarso. Aturannya sendiri ada di jalur.js.
export function rambuJalan(b, put) {
  let merah = bahan('#c4211c'),
    biru = bahan('#1f5fa8'),
    putih = M.brickWhite,
    tiang = (e, t, r, a) =>
      b.at(
        e,
        t,
        r,
        () => {
          b.cyl(M.nickel, 0.045, 0.05, 2.95, 0, 0, 0, 8);
          b.round(0.12, 0, 0);
          a();
        },
        tinggi(e, t),
      ),
    cakram = (e, t) => {
      b.cyl(putih, 0.45, 0.45, 0.03, 0, 2.5, 0.06, 28, Math.PI / 2);
      b.cyl(e, 0.415, 0.415, 0.04, 0, 2.5, 0.065, 28, Math.PI / 2);
      t();
    },
    larang = () => cakram(merah, () => b.box(putih, 0.6, 0.15, 0.02, 0, 2.425, 0.09)),
    kiri = () =>
      cakram(biru, () => {
        b.box(putih, 0.34, 0.1, 0.02, 0.08, 2.45, 0.09);
        b.poly(putih, [
          [-0.3, 2.5, 0.1],
          [-0.06, 2.34, 0.1],
          [-0.06, 2.66, 0.1],
        ]);
      });
  for (let [e, t, r] of [
    [-38, -19.3, -2.826],
    [-44.6, -17.1, -2.826],
    [69.3, 287, 0.14],
    [63.3, 285.5, 0.14],
  ])
    tiang(e, t, r, () => {
      larang();
      put(sign('DILARANG MASUK', { w: 1.05, h: 0.22, bg: '#fffdf6', fg: '#8f2a22' }), 0, 1.86, 0.08);
    });
  tiang(-43.7, -41.5, -2.889, () => {
    kiri();
    put(sign('BELOK KIRI', { w: 1, h: 0.24, bg: '#fffdf6', fg: '#1f4f8a' }), 0, 1.84, 0.08);
  });
  // panah belok kiri di aspal, lajur ke selatan
  let d = [0.25, 0.968],
    p = (e, t) => {
      let r = -48.35 + d[0] * e + d[1] * t,
        a = -43.2 + d[1] * e - d[0] * t,
        o = r + d[1] * 1.4,
        s = a - d[0] * 1.4;
      return [o, tinggi(o, s) + 0.16, s];
    },
    g = (e) =>
      b.segi(
        M.marka,
        e.map(([e, t]) => p(e, t)),
        [0, 1, 0],
        e,
      );
  g([
    [0, -0.12],
    [2.6, -0.12],
    [2.6, 0.12],
    [0, 0.12],
  ]);
  g([
    [2.36, 0.12],
    [2.6, 0.12],
    [2.6, 0.8],
    [2.36, 0.8],
  ]);
  g([
    [2.05, 0.8],
    [2.9, 0.8],
    [2.48, 1.45],
    [2.48, 1.45],
  ]);
}

// Pengingat untuk pemain yang berkendara melawan arah: mulut jalan, arah masuk yang dilarang, pesan.
const LARANGAN = [
  [-44.2, -27.1, 0.31, 0.95, 'Dilarang masuk. Belok kiri ke arah gereja.'],
  [67.5, 297.6, -0.14, -0.99, 'Dilarang masuk. Ambil kiri ke Jl. A. Yani.'],
];
let pesanRambu = 0;
export function ingatRambu(dt, main, kendara) {
  let n = document.getElementById('rambu'),
    r = -Math.sin(main.yaw),
    i = -Math.cos(main.yaw);
  if (kendara.jenis && main.mode === 'jalan')
    for (let [x, z, u, v, pesan] of LARANGAN) {
      let a = main.x - x,
        o = main.z - z,
        s = a * u + o * v,
        c = Math.abs(a * v - o * u);
      if (c < 4 && s > -2 && s < 30 && r * u + i * v > 0.5) {
        pesanRambu = 2.5;
        n.textContent !== pesan && (n.textContent = pesan);
      }
    }
  pesanRambu -= dt;
  let l = pesanRambu > 0 && main.mode === 'jalan';
  n.hidden === l && (n.hidden = !l);
}

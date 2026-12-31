import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Indeks petak 12 m, supaya pencarian tetangga tidak memeriksa seluruh kota.
export class Petak {
  constructor() { this.m = new Map(); }
  kotak(o, x0, x1, z0, z1) {
    for (let i = Math.floor(x0 / 12); i <= Math.floor(x1 / 12); i++) for (let j = Math.floor(z0 / 12); j <= Math.floor(z1 / 12); j++) {
      const k = i * 10007 + j; if (!this.m.has(k)) this.m.set(k, []); this.m.get(k).push(o);
    }
  }
  ruas(s, e) { this.kotak(s, Math.min(s.ax, s.bx) - s.r - e, Math.max(s.ax, s.bx) + s.r + e, Math.min(s.az, s.bz) - s.r - e, Math.max(s.az, s.bz) + s.r + e); }
  di(x, z) { return this.m.get(Math.floor(x / 12) * 10007 + Math.floor(z / 12)) || []; }
}

// Mengumpulkan geometri per material dan petak 420 m lalu menggabungkannya, supaya
// draw call sedikit dan yang di luar pandangan dilewati. Penghalang dicatat bersamaan.
export class Builder {
  constructor() {
    this.parts = new Map();
    this.mentah = new Map();
    this.halang = new Petak();
    this.naik = 0; // ketinggian lantai untuk segi()
    this.boxes = [];
    this.circles = [];
    this.m = new THREE.Matrix4();
  }

  // Bagian depan bangunan selalu +z lokal.
  at(x, z, rot, fn, y = 0, sx = 1, sz = 1) {
    const prev = this.m;
    this.m = prev.clone().multiply(new THREE.Matrix4().makeRotationY(rot).scale(V(sx, 1, sz)).setPosition(x, y, z));
    fn();
    this.m = prev;
  }

  add(mat, geo, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const local = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z);
    g.applyMatrix4(local.premultiply(this.m));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    this.kotakPetak(mat, g.attributes.position.array[0], g.attributes.position.array[2]).push(g);
  }

  kotakPetak(mat, x, z, map = this.parts, baru = () => []) {
    const k = `${mat.id},${Math.floor(x / 420)},${Math.floor(z / 420)}`;
    if (!map.has(k)) map.set(k, { mat, isi: baru() });
    return map.get(k).isi;
  }

  // Jalur cepat untuk ribuan bidang bangunan biasa; koordinat kota, UV dalam meter.
  segi(mat, p, n, uv) {
    const m = this.kotakPetak(mat, p[0][0], p[0][2], this.mentah, () => ({ pos: [], nor: [], uv: [] }));
    for (let i = 2; i < p.length; i++) for (const t of [0, i - 1, i]) { m.pos.push(p[t][0], p[t][1] + this.naik, p[t][2]); m.nor.push(...n); m.uv.push(...uv[t]); }
  }
  // Bidang tegak di dinding a-c, dari s0 sampai s1 meter, maju `o` meter.
  bidang(mat, a, c, s0, s1, y0, y1, o) {
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]), ux = (c[0] - a[0]) / l, uz = (c[1] - a[1]) / l;
    const t = (s, y) => [a[0] + ux * s - uz * o, y, a[1] + uz * s + ux * o];
    this.segi(mat, [t(s0, y0), t(s1, y0), t(s1, y1), t(s0, y1)], [-uz, 0, ux], [[s0, y0], [s1, y0], [s1, y1], [s0, y1]]);
  }
  teritis(mat, a, c, y, d) {
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = -(c[1] - a[1]) / l * d, nz = (c[0] - a[0]) / l * d;
    this.segi(mat, [[a[0] + nx, y - 0.45, a[1] + nz], [c[0] + nx, y - 0.45, c[1] + nz], [c[0], y, c[1]], [a[0], y, a[1]]], [nx / d * 0.3, 0.95, nz / d * 0.3], [[0, 0], [l, 0], [l, d], [0, d]]);
  }
  // Bidang datar menghadap ke atas. Segitiga dihitung dari garis tepinya.
  datar(mat, pts, y) {
    const v = pts.map(([x, z]) => new THREE.Vector2(x, -z));
    if (THREE.ShapeUtils.isClockWise(v)) { v.reverse(); }
    for (const t of THREE.ShapeUtils.triangulateShape(v, [])) this.segi(mat, t.map((i) => [v[i].x, y, -v[i].y]), [0, 1, 0], t.map((i) => [v[i].x, v[i].y]));
  }
  poligon(q) {
    const xs = q.map((p) => p[0]), zs = q.map((p) => p[1]);
    this.halang.kotak({ q }, Math.min(...xs) - 1, Math.max(...xs) + 1, Math.min(...zs) - 1, Math.max(...zs) + 1);
  }
  kena(x, z, r) {
    return this.halang.di(x, z).some((o) => {
      if (o.q) {
        let dalam = false;
        for (let i = 0, j = o.q.length - 1; i < o.q.length; j = i++) {
          const [ax, az] = o.q[j], [bx, bz] = o.q[i], dx = bx - ax, dz = bz - az;
          if ((bz > z) !== (az > z) && x < ((ax - bx) * (z - bz)) / (az - bz) + bx) dalam = !dalam;
          const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1e-9)));
          if (Math.hypot(x - ax - t * dx, z - az - t * dz) < r) return true;
        }
        return dalam;
      }
      const dx = x - o.x, dz = z - o.z;
      if (o.r) return Math.hypot(dx, dz) < o.r + r;
      return Math.abs(dx * o.c + dz * o.s) < o.hw + r && Math.abs(-dx * o.s + dz * o.c) < o.hd + r;
    });
  }

  // y = sisi bawah kotak. UV dalam meter.
  box(mat, w, h, d, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let i = 0; i < 24; i++) {
      const [u, v] = dims[i >> 2];
      uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
    }
    this.add(mat, g, x, y + h / 2, z, ry, rx, rz);
  }

  cyl(mat, r1, r2, h, x, y, z, seg = 16, rx = 0, rz = 0, open = false) {
    const g = new THREE.CylinderGeometry(r1, r2, h, seg, 1, open);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6.28 * Math.max(r1, r2), uv.getY(i) * h);
    this.add(mat, g, x, y + h / 2, z, 0, rx, rz);
  }

  shape(mat, pts, depth, x, y, z, ry = 0) {
    const s = pts instanceof THREE.Shape ? pts : new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b)));
    this.add(mat, new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 10 }), x, y, z, ry);
  }

  // Segi tiga/empat bebas, UV dihitung dari sisi pertama.
  poly(mat, pts) {
    const p = pts.map((a) => V(...a));
    const u = p[1].clone().sub(p[0]).normalize();
    const n = u.clone().cross(p[2].clone().sub(p[0])).normalize();
    const v = n.clone().cross(u);
    const pos = [], uv = [], nor = [];
    for (const t of p.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) {
      const q = p[t].clone().sub(p[0]);
      pos.push(...p[t]); nor.push(...n); uv.push(q.dot(u), q.dot(v));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    this.add(mat, g);
  }

  hip(mat, w, d, h, y, over = 0.8) {
    if (d > w) { this.at(0, 0, Math.PI / 2, () => this.hip(mat, d, w, h, y, over)); return; }
    const W = w / 2 + over, D = d / 2 + over, r = W - D, t = y + h;
    this.poly(mat, [[-W, y, D], [W, y, D], [r, t, 0], [-r, t, 0]]);
    this.poly(mat, [[W, y, -D], [-W, y, -D], [-r, t, 0], [r, t, 0]]);
    this.poly(mat, [[W, y, D], [W, y, -D], [r, t, 0]]);
    this.poly(mat, [[-W, y, -D], [-W, y, D], [-r, t, 0]]);
  }

  // Bubungan sejajar z, gevel menghadap ±z.
  gable(mat, w, d, h, y, over = 0.6) {
    const W = w / 2 + over, D = d / 2 + over, e = y - (over * h) / (w / 2), t = y + h;
    this.poly(mat, [[W, e, D], [W, e, -D], [0, t, -D], [0, t, D]]);
    this.poly(mat, [[-W, e, -D], [-W, e, D], [0, t, D], [0, t, -D]]);
  }

  solid(w, d, x = 0, z = 0, peta = false) {
    const p = V(x, 0, z).applyMatrix4(this.m), u = V(x + w / 2, 0, z).applyMatrix4(this.m).sub(p), v = V(x, 0, z + d / 2).applyMatrix4(this.m).sub(p);
    const hw = u.length(), hd = v.length(), o = { x: p.x, z: p.z, hw, hd, c: u.x / hw, s: u.z / hw, peta }, e = hw + hd + 1;
    this.boxes.push(o); this.halang.kotak(o, p.x - e, p.x + e, p.z - e, p.z + e);
  }

  round(r, x = 0, z = 0, peta = false) {
    const p = V(x, 0, z).applyMatrix4(this.m), k = Math.hypot(this.m.elements[0], this.m.elements[2]), o = { x: p.x, z: p.z, r: r * k, peta }, e = o.r + 1;
    this.circles.push(o); this.halang.kotak(o, p.x - e, p.x + e, p.z - e, p.z + e);
  }

  // Dinding sepanjang x lokal dengan lubang nyata {x, w, y, h}. y = 0 berarti pintu.
  wall(mat, len, h, t, z, holes = []) {
    let x = -len / 2;
    const put = (a, b, y0, y1, block) => {
      if (b - a < 0.01) return;
      if (y1 - y0 > 0.01) this.box(mat, b - a, y1 - y0, t, (a + b) / 2, y0, z);
      if (block) this.solid(b - a, t, (a + b) / 2, z);
    };
    for (const o of [...holes].sort((a, b) => a.x - b.x)) {
      put(x, o.x - o.w / 2, 0, h, true);
      put(o.x - o.w / 2, o.x + o.w / 2, 0, o.y, o.y > 0);
      put(o.x - o.w / 2, o.x + o.w / 2, o.y + o.h, h, false);
      x = o.x + o.w / 2;
    }
    put(x, len / 2, 0, h, true);
  }

  build(scene) {
    for (const { mat, isi } of this.mentah.values()) {
      const g = new THREE.BufferGeometry();
      for (const [k, a, n] of [['position', isi.pos, 3], ['normal', isi.nor, 3], ['uv', isi.uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
      this.kotakPetak(mat, isi.pos[0], isi.pos[2]).push(g);
    }
    this.mentah.clear();
    for (const { mat, isi: list } of this.parts.values()) {
      const mesh = new THREE.Mesh(mergeGeometries(list), mat);
      mesh.castShadow = !mat.userData.noCast;
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      scene.add(mesh);
    }
    this.parts.clear();
  }
}

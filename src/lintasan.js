// Jalan sebagai satu pita menerus: posisi dan arah menurut panjang lintasan.
// p = [x, z, x, z, ...]; hasilnya f = panjang, s = jarak tiap titik, d(s) = arah, h(s, o) = titik s meter dari awal, o meter ke samping.
export function lintasan(p) {
  let q = [],
    s = [0];
  for (let i = 0; i < p.length; i += 2) q.push([p[i], p[i + 1]]);
  for (let i = 1; i < q.length; i++) s.push(s[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  let g = q.slice(1).map((e, i) => {
      let d = s[i + 1] - s[i] || 1;
      return [(e[0] - q[i][0]) / d, (e[1] - q[i][1]) / d];
    }),
    sudut = q.map((_, i) => {
      let a = g[Math.max(0, i - 1)],
        b = g[Math.min(g.length - 1, i)],
        x = a[0] + b[0],
        z = a[1] + b[1],
        l = Math.hypot(x, z) || 1;
      return [x / l, z / l];
    }),
    f = s.at(-1),
    c = (e) => {
      let i = 1;
      for (; i < s.length - 1 && s[i] < e;) i++;
      return [i, Math.max(0, Math.min(1, (e - s[i - 1]) / (s[i] - s[i - 1] || 1)))];
    },
    d = (e) => {
      let [i, t] = c(e),
        a = sudut[i - 1],
        b = sudut[i],
        x = a[0] + (b[0] - a[0]) * t,
        z = a[1] + (b[1] - a[1]) * t,
        l = Math.hypot(x, z) || 1;
      return [x / l, z / l];
    };
  return {
    f,
    s,
    d,
    h: (e, t) => {
      let [i, u] = c(e),
        [x, z] = d(e);
      return [q[i - 1][0] + (q[i][0] - q[i - 1][0]) * u - z * t, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * u + x * t];
    },
  };
}

// Petak-petak pita selebar w. `sambung` = nomor jalan yang menyambung di ujung awal dan akhir (-1 = tidak ada, ujungnya dibulatkan).
export function petakPita(p, w, sambung = [-1, -1], langkah = 2) {
  let L = lintasan(p),
    o = [],
    n = Math.max(1, Math.ceil(L.f / langkah)),
    m = Math.ceil(w / 2.2),
    baris = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => [...L.h((L.f * i) / n, (j / m - 0.5) * w), ...L.h((L.f * i) / n, 0)]));
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) o.push([baris[i][j + 1], baris[i + 1][j + 1], baris[i + 1][j], baris[i][j]]);
  for (let [e, s] of [
    [0, -1],
    [1, 1],
  ])
    if (!(sambung[e] >= 0)) {
      let [x, z] = L.h(e * L.f, 0),
        [a, b] = L.d(e * L.f),
        r = w / 2,
        t = (k, u) => {
          let c = (k / 8 - 0.5) * Math.PI,
            A = Math.cos(c) * s * r * u,
            B = Math.sin(c) * r * u;
          return [x + a * A - b * B, z + b * A + a * B, x, z];
        };
      for (let k = 0; k < 8; k++)
        for (let [u, v] of [
          [0, 0.5],
          [0.5, 1],
        ]) {
          let q = [t(k, u), t(k, v), t(k + 1, v), t(k + 1, u)];
          s > 0 && q.reverse();
          o.push(q);
        }
    }
  return o;
}

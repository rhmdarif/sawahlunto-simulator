import test from 'node:test';
import assert from 'node:assert/strict';
import { buatJaringan, lajur, lanjut, belokan } from '../src/jalur.js';

test('kendaraan selalu punya jalan lanjutan dan jalurnya tidak pernah melompat', () => {
  const J = buatJaringan({ x0: -345, x1: 460, z0: -430, z1: 550 }), R = J.ruas;
  R.forEach((r, n) => { if (r.pakai) for (const arah of [1, -1]) for (let k = 0; k < 8; k++) {
    const e = lanjut(J, [n, arah], () => (k + 0.5) / 8), a = lajur(r, arah), b = lajur(R[e[0]], e[1]), p = [...a, ...belokan(a, b), ...b];
    for (let i = 1; i < p.length; i++) assert.ok(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) < 3, `ruas ${n} ke ${e}`);
  } });
});

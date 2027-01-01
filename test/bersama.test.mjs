import test from 'node:test';
import assert from 'node:assert/strict';
import { baca, diAntara } from '../src/kabar.js';
const B = { x0: -100, x1: 100, z0: -100, z1: 100 };

test('kabar pemain lain yang rusak atau berniat buruk tidak lolos', () => {
  for (const p of [null, {}, { x: 'a', z: 1 }, { x: NaN, z: 1 }, { x: Infinity, z: 0 }]) assert.equal(baca(p, B), null);
  const s = baca({ x: 1e9, z: -1e9, y: 'x', a: 7, v: 1e5, k: 'constructor', m: '<b>', s: {} }, B);
  assert.deepEqual([s.x, s.z, s.y, s.laju, s.jenis, s.mode, s.setir], [100, -100, 0, 20, null, 'jalan', 0]);
  assert.equal(baca({ x: 0, z: 0, k: 'motor' }, B).jenis, 'motor');
  const id = '0123456789abcdef', p = baca({ x: 0, z: 0, i: id, b: id }, B), q = baca({ x: 0, z: 0, i: '<b>', b: 7 }, B); // layar dan pengemudi yang diboncengi
  assert.deepEqual([p.i, p.b, q.i, q.b], [id, id, null, null]);
});
test('gerak dihaluskan, putaran lewat sisi terdekat, dan pindah jauh tidak meluncur', () => {
  const s = (x, a = 0) => baca({ x, z: 0, a }, B);
  assert.equal(diAntara([[0, s(0)], [100, s(1)]], 50).x, 0.5);
  assert.equal(diAntara([[0, s(0)], [100, s(1)], [200, s(3)]], 150).x, 2);
  assert.ok(Math.abs(Math.cos(diAntara([[0, s(0, 3.1)], [100, s(0, -3.1)]], 50).yaw) + 1) < 1e-3);
  assert.equal(diAntara([[0, s(0)], [100, s(50)]], 50).x, 0);
  assert.equal(diAntara([[0, s(4)]], 900).x, 4);
});

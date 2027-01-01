import test from 'node:test';
import assert from 'node:assert/strict';
import { POINTS } from '../src/content.js';

test('setiap titik punya id unik, isi, dan sumber bertautan', () => {
  assert.equal(new Set(POINTS.map((p) => p.id)).size, POINTS.length);
  for (const p of POINTS) {
    assert.ok(p.judul && p.masa && p.isi.length, p.id);
    assert.ok(p.sumber.length, `${p.id} tanpa sumber`);
    for (const [nama, url] of p.sumber) assert.ok(nama && /^https?:\/\//.test(url), p.id);
  }
});

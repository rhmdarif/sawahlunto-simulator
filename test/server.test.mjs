import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import WebSocket from 'ws';
import { buatServer, bersihkan, rapikanNama } from '../server/index.mjs';

test('nama dan posisi dari pemain dibersihkan', () => {
  assert.equal(rapikanNama('  Budi\u202e\n  <b> '), 'Budi <b>'); assert.equal(rapikanNama({}), 'Tamu'); assert.equal(rapikanNama('a'.repeat(99)).length, 24);
  assert.equal(bersihkan({ x: 'a', z: 1 }), null);
  assert.deepEqual(bersihkan({ x: 1e9, z: 2, k: 'tank', m: 'x', jahat: 'ya' }), { x: 2000, y: 0, z: 2, a: 0, v: 0, h: 0, m: 'jalan' });
  const id = '0123456789abcdef', b = bersihkan({ x: 0, z: 0, i: id, b: id }), c = bersihkan({ x: 0, z: 0, i: 'x', b: null });
  assert.deepEqual([b.i, b.b, 'i' in c, 'b' in c], [id, id, false, false]);
});

test('pemain saling melihat, pindah nama, dan hilang saat keluar; asal lain dan pemain berlebih ditolak', async (t) => {
  const s = await buatServer({ maks: 2 }); s.listen(0, '127.0.0.1'); await once(s, 'listening'); t.after(() => s.tutup());
  const u = `127.0.0.1:${s.address().port}`, buka = async (origin = `http://${u}`) => { const w = new WebSocket(`ws://${u}/ws`, { origin }); w.isi = []; w.on('message', (d) => w.isi.push(JSON.parse(d))); await once(w, 'open'); return w; };
  const tunggu = async (w, f) => { for (let i = 0; i < 100; i++) { const d = w.isi.find(f); if (d) return d; await new Promise((r) => setTimeout(r, 10)); } assert.fail('tidak ada kabar'); };
  await assert.rejects(buka('https://lain.contoh'), /403/);
  const a = await buka(); a.send(JSON.stringify({ j: 'nama', nama: 'Budi' })); a.send('rusak{'); a.send(JSON.stringify({ j: 'p', p: { x: 1, z: 2 } }));
  await tunggu(a, (d) => d.orang?.some((o) => o[1] === 'Budi'));
  const b = await buka(), halo = await tunggu(b, (d) => d.j === 'halo'); assert.equal(halo.orang[0][1], 'Budi'); assert.equal(halo.orang[0][2].x, 1);
  await assert.rejects(buka(), /503/);
  a.send(JSON.stringify({ j: 'p', p: { x: 5, z: 2, k: 'motor' } })); assert.equal((await tunggu(b, (d) => d.gerak?.length)).gerak[0][1].k, 'motor');
  a.close(); await tunggu(b, (d) => d.keluar?.includes(halo.orang[0][0]));
  assert.equal((await (await fetch(`http://${u}/sehat`)).json()).pemain, 1); b.close();
});

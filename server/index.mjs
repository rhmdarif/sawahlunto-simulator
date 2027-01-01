// Server Jelajah Sawahlunto: menyajikan hasil build (dist/) dan meneruskan posisi pemain lewat WebSocket di /ws.
// Tidak menyimpan apa pun: semua ada di memori dan hilang saat pemain keluar.
//   PORT    porta (bawaan 8080)
//   MAKS    pemain paling banyak sekaligus (bawaan 50)
//   ASAL    asal halaman lain yang boleh menyambung, dipisah koma, misalnya https://contoh.id (bawaan: hanya halaman dari server ini)
//   PROKSI  isi 1 bila di belakang proksi tepercaya, supaya alamat pemain dibaca dari X-Forwarded-For
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { createHash, randomBytes } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { WebSocketServer } from 'ws';

const DETAK = 40; // milidetik antara dua kiriman ke semua pemain
const BATAS_PESAN = 60, PER_ALAMAT = 12; // pesan per detik per pemain, sambungan per alamat
const JENIS = new Set(['sepeda', 'motor']), MODE = new Set(['jalan', 'jeda', 'kereta', 'baca']);

const layar = (v) => typeof v === 'string' && /^[0-9a-f]{16}$/.test(v);
export const rapikanNama = (s) => (typeof s === 'string' ? s.normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim() : '').slice(0, 24).replace(/[\ud800-\udbff]$/, '').trim() || 'Tamu';
// Hanya medan yang dikenal dan angka yang wajar yang diteruskan ke pemain lain.
export function bersihkan(p) {
  if (!p || typeof p !== 'object' || !Number.isFinite(p.x) || !Number.isFinite(p.z)) return null;
  const n = (v, m) => (Number.isFinite(v) ? Math.min(m, Math.max(-m, v)) : 0), o = { x: n(p.x, 2000), y: n(p.y, 500), z: n(p.z, 2000), a: n(p.a, 10), v: n(p.v, 20), h: Math.max(0, n(p.h, 1e9)), m: MODE.has(p.m) ? p.m : 'jalan' };
  if (layar(p.i)) o.i = p.i; if (layar(p.b)) o.b = p.b;
  return JENIS.has(p.k) ? { ...o, k: p.k, s: n(p.s, 1), g: n(p.g, 1), t: n(p.t, 1) } : o;
}

export async function buatServer({ berkas, maks = 50, asal = [], proksi = false } = {}) {
  const html = berkas ? await readFile(berkas) : Buffer.from('<!doctype html><p>Jalankan <code>npm run build</code> dulu.'), padat = gzipSync(html), tanda = `"${createHash('sha256').update(html).digest('hex').slice(0, 20)}"`;
  const pemain = new Map(), perAlamat = new Map(); // id -> { ws, nama, p, berubah, kenal, jatah, hidup }

  const server = http.createServer((q, r) => {
    const jalur = (q.url || '/').split('?')[0]; r.setHeader('X-Content-Type-Options', 'nosniff');
    if (q.method !== 'GET' && q.method !== 'HEAD') return r.writeHead(405).end();
    if (jalur === '/sehat') return r.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify({ pemain: pemain.size }));
    if (jalur !== '/' && jalur !== '/index.html') return r.writeHead(404, { 'Content-Type': 'text/plain' }).end('Tidak ada');
    r.setHeader('ETag', tanda); r.setHeader('Cache-Control', 'no-cache'); r.setHeader('Vary', 'Accept-Encoding');
    if (q.headers['if-none-match']?.replace(/^W\//, '') === tanda) return r.writeHead(304).end();
    const gz = /\bgzip\b/.test(q.headers['accept-encoding'] || ''), isi = gz ? padat : html;
    r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': isi.length, ...(gz && { 'Content-Encoding': 'gzip' }) }).end(q.method === 'HEAD' ? undefined : isi);
  });

  const wss = new WebSocketServer({ noServer: true, maxPayload: 1024, perMessageDeflate: false });
  const tolak = (s, kode) => { s.end(`HTTP/1.1 ${kode}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`); };
  server.on('upgrade', (q, soket, kepala) => {
    soket.on('error', () => soket.destroy());
    if ((q.url || '').split('?')[0] !== '/ws') return tolak(soket, '404 Not Found');
    let sama = false; try { sama = new URL(q.headers.origin).host === q.headers.host; } catch { /* tanpa asal = bukan browser */ }
    if (!sama && !asal.includes(q.headers.origin)) return tolak(soket, '403 Forbidden');
    const alamat = (proksi && q.headers['x-forwarded-for']?.split(',').at(-1).trim()) || q.socket.remoteAddress || '?';
    if (pemain.size >= maks || (perAlamat.get(alamat) || 0) >= PER_ALAMAT) return tolak(soket, '503 Service Unavailable');
    wss.handleUpgrade(q, soket, kepala, (ws) => masuk(ws, alamat));
  });

  const kirim = (o, d) => { if (o.ws.readyState === 1) o.ws.send(typeof d === 'string' ? d : JSON.stringify(d)); };
  function masuk(ws, alamat) {
    const id = randomBytes(6).toString('hex'), o = { ws, nama: 'Tamu', p: null, baru: true, berubah: false, jatah: BATAS_PESAN, hidup: true };
    perAlamat.set(alamat, (perAlamat.get(alamat) || 0) + 1); ws._socket?.setNoDelay(true);
    kirim(o, { j: 'halo', id, orang: [...pemain].map(([i, b]) => [i, b.nama, b.p]) }); pemain.set(id, o);
    ws.on('pong', () => { o.hidup = true; }); ws.on('error', () => ws.terminate());
    ws.on('message', (data, biner) => {
      if (--o.jatah < 0) { if (o.jatah < -BATAS_PESAN * 3) ws.close(1008, 'terlalu cepat'); return; }
      let d; try { d = biner ? null : JSON.parse(data); } catch { return; }
      if (d?.j === 'p') { const p = bersihkan(d.p); if (p) { o.p = p; o.berubah = true; } } else if (d?.j === 'nama') { o.nama = rapikanNama(d.nama); o.baru = true; } else if (d?.j === 'ukur' && Number.isFinite(d.w)) kirim(o, { j: 'ukur', w: d.w });
    });
    ws.on('close', () => { pemain.delete(id); keluar.push(id); const n = perAlamat.get(alamat) - 1; n > 0 ? perAlamat.set(alamat, n) : perAlamat.delete(alamat); });
  }

  const keluar = [];
  const detak = setInterval(() => {
    const orang = [], gerak = [];
    for (const [id, o] of pemain) { if (o.baru) orang.push([id, o.nama, o.p]); else if (o.berubah) gerak.push([id, o.p]); o.baru = o.berubah = false; }
    if (!orang.length && !gerak.length && !keluar.length) return;
    const d = JSON.stringify({ j: 'd', orang, gerak, keluar: keluar.splice(0) });
    for (const o of pemain.values()) if (o.ws.bufferedAmount < 262144 || orang.length) kirim(o, d); // jaringan lambat: posisi lama dilewati saja
  }, DETAK);
  const isiUlang = setInterval(() => { for (const o of pemain.values()) o.jatah = Math.min(BATAS_PESAN, o.jatah + BATAS_PESAN); }, 1000);
  const periksa = setInterval(() => { for (const o of pemain.values()) { if (!o.hidup) { o.ws.terminate(); continue; } o.hidup = false; o.ws.ping(); } }, 15000);
  server.on('close', () => { for (const t of [detak, isiUlang, periksa]) clearInterval(t); });
  server.tutup = () => { for (const o of pemain.values()) o.ws.close(1001, 'server dimulai ulang'); server.close(); setTimeout(() => server.closeAllConnections(), 1000).unref(); };
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { PORT = 8080, MAKS = 50, ASAL = '', PROKSI } = process.env;
  const server = await buatServer({ berkas: new URL('../dist/index.html', import.meta.url), maks: Number(MAKS) || 50, asal: ASAL.split(',').map((s) => s.trim()).filter(Boolean), proksi: PROKSI === '1' });
  server.listen(Number(PORT), () => console.log(`Jelajah Sawahlunto di http://localhost:${PORT}`));
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => server.tutup());
}

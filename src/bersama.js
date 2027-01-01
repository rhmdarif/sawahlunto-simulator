// Bermain bersama: pemain lain yang sedang membuka artifact yang sama. Memakai kemampuan `room` dan `user` milik artifact Claude.
// Bila halaman disajikan oleh server/index.mjs, server itulah yang dipakai (soket.js). Selain itu bagian ini diam dan gamenya berjalan sendiri.
// Semua yang datang dari pemain lain dianggap tidak tepercaya: angkanya diperiksa, tulisannya hanya lewat textContent.
import * as THREE from 'three';
import { baca, diAntara, sudut } from './kabar.js';
import { buatSoket } from './soket.js';
import { buatTokoh } from './tokoh.js';

// Jalur utama `room`; jalur cadangan `db` (dokumen hadir/<layar>) untuk perangkat yang tidak saling terlihat di `room`.
const TUNDA_DB = 1100, KIRIM_DB = 450, DETAK_DB = 9000, HILANG_DB = 26000;
const layar = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join(''); // satu halaman terbuka = satu layar
const TUNDA_WS = 100, KIRIM_WS = 50; // server sendiri
const TUNDA = 180, KIRIM = 100; // milidetik: gambar sedikit tertunda supaya gerak di antara dua kabar bisa dihaluskan
const JAUH = 260, TANDA = 70; // meter: batas menggambar karakter dan namanya
const WARNA = [['#3e6d8e', '#e0ae42'], ['#6d8a4e', '#7a4a6b'], ['#c9583f', '#36566b'], ['#7a4a6b', '#d9a441'], ['#d9a441', '#2f4d43'], ['#2f4d43', '#c9583f'], ['#f0ece2', '#3e6d8e'], ['#c8909a', '#4b5a63']];
const bulat = (n, k = 100) => Math.round(n * k) / k;

export function buatBersama(scene, { main, kendara, camera, tokoh, penjaga, batas, sentuh, arah, saatBerubah, saatServer }) {
  const lain = new Map(), wadah = document.getElementById('nama-pemain'), kabarEl = document.getElementById('kabar'), v3 = new THREE.Vector3();
  let room = null, user = null, keadaan = 'menyambung', rekonsiliasi = 0, hadir = 0, galat = '', db = null, dbSiap = false, dbSibuk = false, dbTerakhir = '', dbKapan = -1e9, dbMulai = false, galatDb = '', tumpangan = null, penumpang = null, gantiNama = false, akuId = null;
  const kabarDb = new Map(); // layar lain -> { t, lihat, data }
  let salam = 0, lambai = 0, terakhir = '', kirimLagi = 0, kabarSisa = 0, siapSejak = Infinity;
  const kabar = (t) => { kabarEl.textContent = t; kabarEl.hidden = false; kabarSisa = 3.5; };
  const daftar = () => [...lain.values()].filter((o) => o.riwayat.length).map((o) => ({ kunci: o.kunci, nama: o.nama, x: o.kini.x, y: o.kini.y, z: o.kini.z, yaw: o.kini.yaw, jeda: o.kini.mode === 'jeda' }));

  async function kenali() {
    gantiNama = false;
    const ids = [...new Set([...lain.values()].map((o) => o.by).filter(Boolean))], p = user && ids.length ? await user.profiles(ids) : {};
    let n = 0; for (const o of lain.values()) { o.nama = o.isMe ? 'Anda (layar lain)' : (o.by && p[o.by]?.name) || o.namaKirim || `Pemain ${++n}`; o.tanda.firstChild.textContent = o.nama; }
    saatBerubah(daftar());
  }
  function buang(kunci) {
    const o = lain.get(kunci); if (!o) return;
    lain.delete(kunci); o.tanda.remove();
    if (o.badan) { scene.remove(o.badan); o.badan.traverse((m) => m.isMesh && m.geometry.dispose()); }
  }
  function terima(p) {
    const k = baca(p.presence, batas); let o = lain.get(p.peer);
    if (!o) {
      const tanda = document.createElement('p'); tanda.append(document.createElement('span'), document.createElement('small')); tanda.hidden = true; wadah.append(tanda);
      lain.set(p.peer, o = { kunci: p.peer, by: p.by, isMe: p.isMe, nama: 'Pemain', tanda, riwayat: [], kini: null, fase: 0, lambai: 0, cek: 0, terhalang: false });
    }
    o.by = p.by;
    if (!k) { o.riwayat = []; o.kini = null; return false; }
    const t = performance.now(), akhir = o.riwayat.at(-1), baru = !akhir;
    if (akhir && k.salam > akhir[1].salam && k.mode !== 'kereta') { o.lambai = 2.2; kabar(`${o.nama} melambaikan tangan`); }
    const jarak = p.db ? KIRIM_DB * 1.5 : room?.soket ? KIRIM_WS : KIRIM; o.tunda = p.db ? TUNDA_DB : room?.soket ? TUNDA_WS : TUNDA; if (p.nama && p.nama !== o.namaKirim) { o.namaKirim = p.nama; gantiNama = true; }
    if (akhir && t - akhir[0] > jarak * 3) o.riwayat.push([t - jarak, akhir[1]]); // baru bergerak lagi setelah diam
    o.riwayat.push([t, k]); if (o.riwayat.length > 30) o.riwayat.shift();
    o.kini ??= k; return baru;
  }
  const ubah = (k) => { if (k !== keadaan) { keadaan = k; saatBerubah(daftar()); catat(); } };
  async function sambung() {
    if (typeof window.claude?.use !== 'function') {
      if (!/^https?:$/.test(location.protocol)) return ubah('luar');
      saatServer(); return pasang(buatSoket(`${location.protocol.replace('http', 'ws')}//${location.host}/ws`, { saatGagal: () => { room = null; ubah('luar'); } }));
    }
    // Nama pemain menyusul: jawaban `user` bisa lama sekali, dan tidak boleh menahan sambungan.
    window.claude.use('user').then(async (u) => { user = u; akuId = (await u?.id()) ?? null; return kenali(); }).catch(() => {});
    sambungDb();
    const r = await window.claude.use('room').catch((e) => { ubah(`gagal ${e?.code || 'use'}`); return undefined; });
    if (!r) return r === null && ubah('kosong');
    pasang(r);
  }
  function pasang(r) {
    room = r;
    const putus = (e) => { room = null; for (const k of [...lain.keys()]) if (!k.startsWith('db:')) buang(k); ubah(`gagal ${e?.code || '?'}`); saatBerubah([]); };
    room.onConnection((v) => { if (v && siapSejak === Infinity) siapSejak = performance.now(); if (v) ubah('tersambung'); else if (keadaan === 'tersambung') ubah('terputus'); terakhir = ''; }, putus);
    room.onPeers(async ({ joined, updated, left }) => {
      const masuk = [], keluar = [];
      for (const p of left) { const o = lain.get(p.peer); if (o) { if (o.riwayat.length) keluar.push(o.nama); buang(p.peer); } }
      for (const p of [...joined, ...updated]) if (p.kind === 'viewer' && !p.sameTab && terima(p)) masuk.push(p.peer);
      if (joined.length || left.length || masuk.length || gantiNama) await kenali();
      if (main.mode === 'mulai') return;
      const lama = performance.now() - siapSejak > 4000; // yang sudah ada sejak awal tidak diumumkan satu per satu
      for (const k of masuk) if (lama && lain.has(k)) kabar(`${lain.get(k).nama} masuk ke kota`);
      if (keluar.length) kabar(`${keluar.join(', ')} keluar dari kota`);
    }, putus);
  }

  function posisi() {
    const k = kendara.jenis, m = document.hidden ? 'jeda' : main.mode === 'kereta' ? 'kereta' : main.mode === 'jalan' ? 'jalan' : 'baca';
    return { x: bulat(main.x), y: bulat(tokoh.position.y), z: bulat(main.z), a: bulat(sudut(arah())), v: bulat(k ? kendara.laju : kendara.kaki || 0, 10), k: k || null, s: k ? bulat(kendara.setir) : null, g: k ? bulat(kendara.miring) : null, t: k ? bulat(kendara.tanjak) : null, h: salam, m, i: layar, b: tumpangan };
  }
  // ---------- jalur cadangan ----------
  // Catatan kecil untuk mencari sebab gagal sambung: tanpa nama, dan tidak bisa dibaca pengunjung dari luar organisasi.
  let catatan = '';
  function catat() {
    if (!db) return; const c = { room: keadaan, lain: hadir, galat, galatDb, hp: sentuh, aplikasi: /; wv\)|Claude/i.test(navigator.userAgent), alur: main.mode === 'mulai' ? 'awal' : 'kota', cadangan: [...kabarDb.keys()].length }, s = JSON.stringify(c);
    if (s !== catatan) { catatan = s; db.doc(`diagnosa/${layar}`).set({ ...c, t: Date.now() }).catch(() => {}); }
  }
  async function sambungDb() {
    db = await window.claude.use('db').catch(() => null); if (!db) return;
    let pertama = true;
    db.collection('hadir').onSnapshot((snap) => {
      dbSiap = true; const kini = performance.now(), ada = new Set();
      for (const d of snap.docs) {
        if (d.id === layar) continue; const data = d.data(); ada.add(d.id); const t = data?.w, l = kabarDb.get(d.id);
        if (typeof t !== 'number' || l?.t === t) continue;
        if (!l && pertama && Date.now() - t > 60000) { if (Date.now() - t > 3600000) db.doc(`hadir/${d.id}`).delete().catch(() => {}); kabarDb.set(d.id, { t, lihat: -1e9, data }); continue; }
        kabarDb.set(d.id, { t, lihat: kini, data, baru: true });
      }
      for (const k of [...kabarDb.keys()]) if (!ada.has(k)) kabarDb.delete(k);
      pertama = false; lihatDb(kini); saatBerubah(daftar()); catat();
    }, (e) => { dbSiap = false; galatDb = e?.code || '?'; catat(); kabarDb.clear(); for (const k of [...lain.keys()]) if (k.startsWith('db:')) buang(k); saatBerubah(daftar()); });
    catat();
  }
  const diRoom = () => new Set(room ? room.peers().filter((p) => !p.sameTab && typeof p.presence.x === 'number').map((p) => p.presence.i) : []);
  const cadanganHidup = (kini) => { const r = diRoom(); return [...kabarDb].filter(([k, v]) => kini - v.lihat < HILANG_DB && !r.has(k)); };
  function lihatDb(kini) {
    if (!kabarDb.size && !lain.size) return;
    const hidup = cadanganHidup(kini); let beda = false;
    for (const [k, v] of hidup) {
      if (!v.baru && lain.has(`db:${k}`)) continue; v.baru = false;
      const by = typeof v.data.by === 'string' ? v.data.by : null;
      if (terima({ peer: `db:${k}`, by, isMe: !!by && by === akuId, presence: v.data, db: true })) { beda = true; if (main.mode !== 'mulai') kabar('Pemain lain masuk ke kota'); }
    }
    for (const k of [...lain.keys()]) if (k.startsWith('db:') && !hidup.some(([h]) => `db:${h}` === k)) { buang(k); beda = true; }
    if (beda) kenali();
  }
  // Cukup sesekali; lebih rapat hanya kalau ada pemain yang memang tidak terlihat di jalur utama. Satu tulisan pada satu waktu.
  async function kirimDb(kini) {
    if (main.mode === 'mulai' || dbSibuk || kini - dbKapan < KIRIM_DB) return;
    const p = posisi(), s = JSON.stringify(p); if (kini - dbKapan < DETAK_DB && (s === dbTerakhir || (!cadanganHidup(kini).length))) return;
    dbSibuk = true; dbKapan = kini; dbTerakhir = s; if (!dbMulai) { dbMulai = true; catat(); }
    try { await db.doc(`hadir/${layar}`).set({ ...p, by: akuId, w: Date.now() }); } catch (e) { galatDb = e?.code || '?'; catat(); dbKapan = kini + 20000; } finally { dbSibuk = false; }
  }
  addEventListener('pagehide', () => { if (dbMulai) db.doc(`hadir/${layar}`).delete().catch(() => {}); });

  function kirim(kini) {
    if (!room || main.mode === 'mulai' || kini < kirimLagi) return;
    const p = posisi(), s = JSON.stringify(p); if (s === terakhir) return;
    terakhir = s; kirimLagi = kini + (room.soket ? KIRIM_WS : KIRIM); room.presence(p).then(() => '', (e) => e?.code || '?').then((g) => { if (g !== galat) { galat = g; saatBerubah(daftar()); } });
  }
  document.addEventListener('visibilitychange', () => { kirimLagi = 0; kirim(performance.now()); });

  // ---------- berboncengan: pembonceng menempel pada letak pengemudi, yang dihitung di tiap layar sendiri ----------
  const cari = (i) => { for (const o of lain.values()) if (o.kini?.i === i && o.riwayat.length) return o; return null; };
  const pemboncengDari = (i) => { let m = null; for (const o of lain.values()) if (o.kini?.b === i && o.riwayat.length && (!m || o.kini.i < m.kini.i)) m = o; return m; };
  // Letak motor pengemudi yang sedang diboncengi pemain ini; null bila sudah tidak ada.
  const pengemudi = () => { const o = tumpangan && cari(tumpangan), s = o?.kini; return s?.jenis === 'motor' && s.mode !== 'kereta' ? s : null; };
  const penuh = () => { const o = pemboncengDari(tumpangan); return !!o && o.kini.i < layar; }; // dua orang naik bersamaan: satu mengalah
  function calon() { // motor berhenti atau pelan di dekat sini yang jok belakangnya kosong
    let m = null, d = 3; if (kendara.jenis || tumpangan) return null;
    for (const o of lain.values()) { const s = o.kini; if (!s?.i || !o.riwayat.length || s.jenis !== 'motor' || s.mode !== 'jalan' || Math.abs(s.laju) > 2.5 || Math.abs(s.y - main.y) > 1.5 || pemboncengDari(s.i)) continue; const j = Math.hypot(s.x - main.x, s.z - main.z); if (j < d) { d = j; m = o; } }
    return m && { i: m.kini.i, nama: m.nama };
  }
  function letak(o) {
    const s = o.kini; if (!s.b) return null;
    if (s.b === layar) return kendara.jenis === 'motor' ? { x: tokoh.position.x, y: tokoh.position.y, z: tokoh.position.z, yaw: arah(), miring: kendara.miring, tanjak: kendara.tanjak } : null;
    const p = cari(s.b)?.kini; return p?.jenis === 'motor' ? p : null;
  }

  // Dijalankan sebelum pemain bergerak: letak pemain lain pada bingkai ini.
  function maju(dt) {
    const kini = performance.now();
    if (room && kini > rekonsiliasi) { // kalau ada kabar yang terlewat, daftar resmi yang dipakai
      rekonsiliasi = kini + 1500; const ada = room.peers().filter((p) => p.kind === 'viewer' && !p.sameTab); let beda = ada.length !== hadir; hadir = ada.length;
      for (const p of ada) if (!lain.get(p.peer)?.riwayat.length && terima(p)) beda = true;
      for (const k of [...lain.keys()]) if (!k.startsWith('db:') && !ada.some((p) => p.peer === k)) { buang(k); beda = true; }
      if (beda) { kenali(); catat(); }
    }
    if (dbSiap) lihatDb(kini);
    lambai = Math.max(0, lambai - dt);
    if (kabarSisa > 0 && (kabarSisa -= dt) <= 0) kabarEl.hidden = true;
    for (const o of lain.values()) {
      if (!o.riwayat.length) { if (o.badan) o.badan.visible = false; o.tanda.hidden = true; continue; }
      const s = diAntara(o.riwayat, kini - o.tunda), d = Math.hypot(s.x - o.kini.x, s.z - o.kini.z); if (d < 12 && !s.jenis) o.fase += d * 1.9;
      o.kini = s; o.lambai = Math.max(0, o.lambai - dt); o.jarak = Math.hypot(s.x - main.x, s.z - main.z);
    }
    const p = kendara.jenis === 'motor' ? pemboncengDari(layar) : null; kendara.membawa = !!p;
    if ((p?.kunci ?? null) !== penumpang) { if (p) kabar(`${p.nama} naik ke motor Anda`); else if (kendara.jenis === 'motor' && lain.has(penumpang)) kabar(`${lain.get(penumpang).nama} turun dari motor`); penumpang = p?.kunci ?? null; }
  }
  // Dijalankan sesudah pemain digambar.
  function jalan(dt) {
    const kini = performance.now(), dekat = [...lain.values()].filter((o) => o.riwayat.length); kirim(kini); if (dbSiap) kirimDb(kini);
    dekat.sort((a, b) => a.jarak - b.jarak).forEach((o, i) => {
      const b = letak(o), s = b ? { ...o.kini, x: b.x, y: b.y, z: b.z, yaw: b.yaw, miring: b.miring, tanjak: b.tanjak } : o.kini, tampak = i < (sentuh ? 8 : 20) && o.jarak < JAUH && s.mode !== 'kereta' && main.mode !== 'kereta';
      if (tampak && !o.badan) { let h = 0; for (const c of o.by || o.kunci) h = (h * 31 + c.charCodeAt(0)) >>> 0; o.badan = buatTokoh(...WARNA[h % WARNA.length]); scene.add(o.badan); }
      if (o.badan) o.badan.visible = tampak;
      if (tampak) {
        o.badan.position.set(s.x, s.y, s.z); const diam = s.mode !== 'jalan';
        o.badan.userData.gerak(dt, diam ? 0 : Math.abs(s.laju), o.fase, s.yaw, [0, 1, 0], b ? { jenis: 'motor', bonceng: true, miring: s.miring, tanjak: s.tanjak } : s.jenis && { membawa: !!s.i && (tumpangan === s.i || !!pemboncengDari(s.i)), jenis: s.jenis, laju: diam ? 0 : s.laju, setir: s.setir, miring: s.miring, tanjak: s.tanjak, gas: s.laju > 0.5 && !diam }, true, o.lambai);
      }
      v3.set(s.x + (b ? Math.sin(s.yaw) * 0.55 : 0), s.y + (s.jenis ? 2.05 : 2.15), s.z + (b ? Math.cos(s.yaw) * 0.55 : 0));
      if ((o.cek -= dt) < 0) { // nama tidak menembus bangunan
        o.cek = 0.3; const dx = v3.x - camera.position.x, dy = v3.y - camera.position.y, dz = v3.z - camera.position.z, l = Math.hypot(dx, dy, dz) || 1;
        o.terhalang = tampak && o.jarak < TANDA && penjaga.tembok.sinar(camera.position.x, camera.position.y, camera.position.z, dx / l, dy / l, dz / l, l) < l - 0.3;
      }
      v3.project(camera); const lihat = tampak && o.jarak < TANDA && !o.terhalang && v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1;
      o.tanda.hidden = !lihat; if (!lihat) return;
      const ket = s.mode === 'jeda' ? 'sedang pergi' : s.mode === 'baca' ? 'sedang membaca' : ''; if (o.tanda.lastChild.textContent !== ket) o.tanda.lastChild.textContent = ket;
      o.tanda.style.transform = `translate(${((v3.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px, ${((0.5 - v3.y * 0.5) * innerHeight).toFixed(1)}px) translate(-50%, ${b ? -205 : -100}%)`; // nama pembonceng di atas nama pengemudi
    });
  }
  sambung();
  // Keadaan sambungan dalam kalimat, supaya pemain tahu kenapa tidak ada orang lain.
  const status = () => {
    const n = daftar().length;
    if (galat && room) return `Posisi Anda gagal dikirim ke pemain lain (${galat}).`;
    const j = room?.soket && room.jeda() !== null ? ` Jeda ke server ${Math.round(room.jeda())} ms.` : '';
    if (n) return `Tersambung. ${n} pemain lain sedang di kota.${j}`;
    if (room?.soket && keadaan === 'tersambung') return `Tersambung. Belum ada pemain lain yang masuk ke kota.${j}`;
    if (keadaan === 'tersambung') return hadir ? `Tersambung. ${hadir} perangkat lain terhubung, tetapi belum masuk ke kota.` : 'Tersambung. Tidak ada perangkat lain yang terhubung.';
    if (dbSiap && keadaan !== 'terputus') return 'Tersambung lewat jalur cadangan. Belum ada pemain lain yang masuk ke kota.';
    if (keadaan === 'menyambung') return 'Menyambungkan ke pemain lain…';
    if (keadaan === 'terputus') return 'Sambungan ke pemain lain terputus, sedang dicoba lagi.';
    if (keadaan === 'luar') return 'Main sendiri: halaman ini dibuka di luar Claude.';
    return `Main sendiri: sambungan antarpemain tidak tersedia di sini (${keadaan}).`;
  };
  return { maju, jalan, daftar, status, kabar, calon, pengemudi, penuh, membonceng: () => !!tumpangan, bonceng: (i) => { tumpangan = i; }, turun: () => { tumpangan = null; }, namai: (n) => room?.namai?.(n), beriTahu: () => kabar(status()), lambaikan: () => { salam = Math.max(salam + 1, Math.floor(Date.now() / 1000) % 1e9); lambai = 2.2; }, lambai: () => lambai };
}

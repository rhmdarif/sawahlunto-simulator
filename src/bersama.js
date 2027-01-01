// Bermain bersama: pemain lain yang sedang membuka artifact yang sama. Memakai kemampuan `room` dan `user` milik artifact Claude.
// Di luar artifact (berkas lokal, tautan publik tanpa akun) bagian ini diam dan gamenya tetap berjalan sendiri.
// Semua yang datang dari pemain lain dianggap tidak tepercaya: angkanya diperiksa, tulisannya hanya lewat textContent.
import * as THREE from 'three';
import { baca, diAntara, sudut } from './kabar.js';
import { buatTokoh } from './tokoh.js';

const TUNDA = 180, KIRIM = 100; // milidetik: gambar sedikit tertunda supaya gerak di antara dua kabar bisa dihaluskan
const JAUH = 260, TANDA = 70; // meter: batas menggambar karakter dan namanya
const WARNA = [['#3e6d8e', '#e0ae42'], ['#6d8a4e', '#7a4a6b'], ['#c9583f', '#36566b'], ['#7a4a6b', '#d9a441'], ['#d9a441', '#2f4d43'], ['#2f4d43', '#c9583f'], ['#f0ece2', '#3e6d8e'], ['#c8909a', '#4b5a63']];
const bulat = (n, k = 100) => Math.round(n * k) / k;

export function buatBersama(scene, { main, kendara, camera, tokoh, penjaga, batas, sentuh, arah, saatBerubah }) {
  const lain = new Map(), wadah = document.getElementById('nama-pemain'), kabarEl = document.getElementById('kabar'), v3 = new THREE.Vector3();
  let room = null, user = null, keadaan = 'menyambung', rekonsiliasi = 0, hadir = 0, galat = '', salam = 0, lambai = 0, terakhir = '', kirimLagi = 0, kabarSisa = 0, siapSejak = Infinity;
  const kabar = (t) => { kabarEl.textContent = t; kabarEl.hidden = false; kabarSisa = 3.5; };
  const daftar = () => [...lain.values()].filter((o) => o.riwayat.length).map((o) => ({ kunci: o.kunci, nama: o.nama, x: o.kini.x, y: o.kini.y, z: o.kini.z, yaw: o.kini.yaw, jeda: o.kini.mode === 'jeda' }));

  async function kenali() {
    const ids = [...new Set([...lain.values()].map((o) => o.by).filter(Boolean))], p = user && ids.length ? await user.profiles(ids) : {};
    let n = 0; for (const o of lain.values()) { o.nama = o.isMe ? 'Anda (layar lain)' : (o.by && p[o.by]?.name) || `Pemain ${++n}`; o.tanda.firstChild.textContent = o.nama; }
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
    if (akhir && t - akhir[0] > KIRIM * 3) o.riwayat.push([t - KIRIM, akhir[1]]); // baru bergerak lagi setelah diam
    o.riwayat.push([t, k]); if (o.riwayat.length > 30) o.riwayat.shift();
    o.kini ??= k; return baru;
  }
  const ubah = (k) => { if (k !== keadaan) { keadaan = k; saatBerubah(daftar()); } };
  async function sambung() {
    if (typeof window.claude?.use !== 'function') return ubah('luar');
    // Nama pemain menyusul: jawaban `user` bisa lama sekali, dan tidak boleh menahan sambungan.
    window.claude.use('user').then((u) => { user = u; return kenali(); }).catch(() => {});
    const r = await window.claude.use('room').catch((e) => { ubah(`gagal ${e?.code || 'use'}`); return undefined; });
    if (!r) return r === null && ubah('kosong');
    room = r;
    const putus = (e) => { room = null; for (const k of [...lain.keys()]) buang(k); ubah(`gagal ${e?.code || '?'}`); saatBerubah([]); };
    room.onConnection((v) => { if (v && siapSejak === Infinity) siapSejak = performance.now(); if (v) ubah('tersambung'); else if (keadaan === 'tersambung') ubah('terputus'); terakhir = ''; }, putus);
    room.onPeers(async ({ joined, updated, left }) => {
      const masuk = [], keluar = [];
      for (const p of left) { const o = lain.get(p.peer); if (o) { if (o.riwayat.length) keluar.push(o.nama); buang(p.peer); } }
      for (const p of [...joined, ...updated]) if (p.kind === 'viewer' && !p.sameTab && terima(p)) masuk.push(p.peer);
      if (joined.length || left.length || masuk.length) await kenali();
      if (main.mode === 'mulai') return;
      const lama = performance.now() - siapSejak > 4000; // yang sudah ada sejak awal tidak diumumkan satu per satu
      for (const k of masuk) if (lama && lain.has(k)) kabar(`${lain.get(k).nama} masuk ke kota`);
      if (keluar.length) kabar(`${keluar.join(', ')} keluar dari kota`);
    }, putus);
  }

  function kirim(kini) {
    if (!room || main.mode === 'mulai' || kini < kirimLagi) return;
    const k = kendara.jenis, m = document.hidden ? 'jeda' : main.mode === 'kereta' ? 'kereta' : main.mode === 'jalan' ? 'jalan' : 'baca';
    const p = { x: bulat(main.x), y: bulat(tokoh.position.y), z: bulat(main.z), a: bulat(sudut(arah())), v: bulat(k ? kendara.laju : kendara.kaki || 0, 10), k: k || null, s: k ? bulat(kendara.setir) : null, g: k ? bulat(kendara.miring) : null, t: k ? bulat(kendara.tanjak) : null, h: salam, m };
    const s = JSON.stringify(p); if (s === terakhir) return;
    terakhir = s; kirimLagi = kini + KIRIM; room.presence(p).then(() => '', (e) => e?.code || '?').then((g) => { if (g !== galat) { galat = g; saatBerubah(daftar()); } });
  }
  document.addEventListener('visibilitychange', () => { kirimLagi = 0; kirim(performance.now()); });

  function jalan(dt) {
    const kini = performance.now(); kirim(kini);
    if (room && kini > rekonsiliasi) { // kalau ada kabar yang terlewat, daftar resmi yang dipakai
      rekonsiliasi = kini + 1500; const ada = room.peers().filter((p) => p.kind === 'viewer' && !p.sameTab); let beda = ada.length !== hadir; hadir = ada.length;
      for (const p of ada) if (!lain.get(p.peer)?.riwayat.length && terima(p)) beda = true;
      for (const k of [...lain.keys()]) if (!ada.some((p) => p.peer === k)) { buang(k); beda = true; }
      if (beda) kenali();
    } lambai = Math.max(0, lambai - dt);
    if (kabarSisa > 0 && (kabarSisa -= dt) <= 0) kabarEl.hidden = true;
    const dekat = [];
    for (const o of lain.values()) {
      if (!o.riwayat.length) { if (o.badan) o.badan.visible = false; o.tanda.hidden = true; continue; }
      const s = diAntara(o.riwayat, kini - TUNDA), d = Math.hypot(s.x - o.kini.x, s.z - o.kini.z); if (d < 12 && !s.jenis) o.fase += d * 1.9;
      o.kini = s; o.lambai = Math.max(0, o.lambai - dt); o.jarak = Math.hypot(s.x - main.x, s.z - main.z); dekat.push(o);
    }
    dekat.sort((a, b) => a.jarak - b.jarak).forEach((o, i) => {
      const s = o.kini, tampak = i < (sentuh ? 8 : 20) && o.jarak < JAUH && s.mode !== 'kereta' && main.mode !== 'kereta';
      if (tampak && !o.badan) { let h = 0; for (const c of o.by || o.kunci) h = (h * 31 + c.charCodeAt(0)) >>> 0; o.badan = buatTokoh(...WARNA[h % WARNA.length]); scene.add(o.badan); }
      if (o.badan) o.badan.visible = tampak;
      if (tampak) {
        o.badan.position.set(s.x, s.y, s.z); const diam = s.mode !== 'jalan';
        o.badan.userData.gerak(dt, diam ? 0 : Math.abs(s.laju), o.fase, s.yaw, [0, 1, 0], s.jenis && { jenis: s.jenis, laju: diam ? 0 : s.laju, setir: s.setir, miring: s.miring, tanjak: s.tanjak, gas: s.laju > 0.5 && !diam }, true, o.lambai);
      }
      v3.set(s.x, s.y + (s.jenis ? 2.05 : 2.15), s.z);
      if ((o.cek -= dt) < 0) { // nama tidak menembus bangunan
        o.cek = 0.3; const dx = v3.x - camera.position.x, dy = v3.y - camera.position.y, dz = v3.z - camera.position.z, l = Math.hypot(dx, dy, dz) || 1;
        o.terhalang = tampak && o.jarak < TANDA && penjaga.tembok.sinar(camera.position.x, camera.position.y, camera.position.z, dx / l, dy / l, dz / l, l) < l - 0.3;
      }
      v3.project(camera); const lihat = tampak && o.jarak < TANDA && !o.terhalang && v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1;
      o.tanda.hidden = !lihat; if (!lihat) return;
      const ket = s.mode === 'jeda' ? 'sedang pergi' : s.mode === 'baca' ? 'sedang membaca' : ''; if (o.tanda.lastChild.textContent !== ket) o.tanda.lastChild.textContent = ket;
      o.tanda.style.transform = `translate(${((v3.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px, ${((0.5 - v3.y * 0.5) * innerHeight).toFixed(1)}px) translate(-50%, -100%)`;
    });
  }
  sambung();
  // Keadaan sambungan dalam kalimat, supaya pemain tahu kenapa tidak ada orang lain.
  const status = () => {
    const n = daftar().length;
    if (galat && room) return `Posisi Anda gagal dikirim ke pemain lain (${galat}).`;
    if (n) return `Tersambung. ${n} pemain lain sedang di kota.`;
    if (keadaan === 'tersambung') return hadir ? `Tersambung. ${hadir} perangkat lain terhubung, tetapi belum masuk ke kota.` : 'Tersambung. Tidak ada perangkat lain yang terhubung.';
    if (keadaan === 'menyambung') return 'Menyambungkan ke pemain lain…';
    if (keadaan === 'terputus') return 'Sambungan ke pemain lain terputus, sedang dicoba lagi.';
    if (keadaan === 'luar') return 'Main sendiri: halaman ini dibuka di luar Claude.';
    return `Main sendiri: sambungan antarpemain tidak tersedia di sini (${keadaan}).`;
  };
  return { jalan, daftar, status, beriTahu: () => kabar(status()), lambaikan: () => { salam = Math.max(salam + 1, Math.floor(Date.now() / 1000) % 1e9); lambai = 2.2; }, lambai: () => lambai };
}

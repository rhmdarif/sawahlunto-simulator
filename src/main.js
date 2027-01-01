import '@fontsource/zilla-slab/latin-500.css';
import '@fontsource/zilla-slab/latin-600.css';
import '@fontsource/zilla-slab/latin-700.css';
import '@fontsource/source-sans-3/latin-400.css';
import '@fontsource/source-sans-3/latin-600.css';
import './style.css';
import * as THREE from 'three';
import { buildWorld, BOUNDS } from './world.js';
import { terhalangAlam, jarakSungai, lebarJalan, tinggi, pijak, diDek, SUNGAI } from './kota.js';
import { TEMPAT, dari, lokal } from './tempat.js';
import P from './peta-data.js';
import { POINTS } from './content.js';
import { KENDARAAN } from './kendaraan.js';
import { buatTokoh, buatPenjaga } from './tokoh.js';
import { buatKeramaian } from './keramaian.js';
import { kereta } from './kereta.js';
import { ingatRambu } from './rambu.js';
import { buatBersama } from './bersama.js';
import { mulaiSuara, setSuara, suaraNyala, suasana, langkah, sirene, bunyiKendaraan, bunyiLalu, klakson } from './audio.js';

const $ = (id) => document.getElementById(id);
const sentuh = matchMedia('(pointer: coarse)').matches;
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TINGGI = 1.68, R = 0.4, JARAK = 3.9; // JARAK: kamera orang ketiga di belakang karakter

// Kawasan yang bukan satu bangunan: [nama, x, z, jari-jari]
const KAWASAN = [['Taman Segitiga', -68, -198, 45], ['Museum Tambang Batubara Ombilin', -7, -190, 24], ['Museum Tari dan Museum Alat Musik', -106, -185, 24],
  ['Depo lokomotif', -99, 209, 24], ['Pegadaian', -5, 178, 18], ['Lapangan Ombilin', 95, -20, 62], ['Rumah Pek Sin Kek', -35, 59, 18], ['Pasar Sawahlunto', 32, 332, 72], ['Kawasan pasar lama', -5, 110, 95]];
function namaTempat(x, z) {
  if (diDalam()) return 'Di dalam Goedang Ransoem';
  let hasil = null, min = 1;
  for (const [n, tx, tz, r] of [...Object.values(TEMPAT).filter((t) => t.nama).map((t) => [t.nama, t.x, t.z, t.r]), ...KAWASAN]) { const d = Math.hypot(x - tx, z - tz) / r; if (d < min) { min = d; hasil = n; } }
  return hasil || (jarakSungai(x, z) < 14 ? 'Tepi Batang Lunto' : 'Permukiman kota tua');
}

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' });
} catch {
  $('btn-mulai').textContent = 'Browser ini tidak mendukung WebGL';
  $('cara').textContent = 'Coba buka dengan Chrome, Edge, Firefox, atau Safari versi terbaru.';
  throw new Error('WebGL tidak tersedia');
}
renderer.setPixelRatio(Math.min(devicePixelRatio, sentuh ? 1.5 : 2));
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.5;
renderer.shadowMap.enabled = true;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog('#cfd2c6', 160, 1150);
const camera = new THREE.PerspectiveCamera(68, 1, 0.12, 2600);
camera.rotation.order = 'YXZ';

scene.add(new THREE.HemisphereLight('#dfe9f2', '#a08e6c', 2.0));
const sun = new THREE.DirectionalLight('#ffe2b0', 3.3);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(sentuh ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -120, right: 120, top: 120, bottom: -120, near: 10, far: 520 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.12;
scene.add(sun, sun.target);
// Bayangan dihitung ulang hanya saat pemain sudah jauh dari pusat bayangan terakhir.
let pusatBayangan = null;
function bayangan(x, z) {
  if (pusatBayangan && Math.hypot(x - pusatBayangan[0], z - pusatBayangan[1]) < 35) return;
  pusatBayangan = [x, z];
  const y = tinggi(x, z); sun.target.position.set(x, y, z); sun.position.set(x - 125, y + 143, z + 113); sun.target.updateMatrixWorld();
  renderer.shadowMap.needsUpdate = true;
}
for (const k of [-8, 8]) { const l = new THREE.PointLight('#ffd9a0', 55, 18, 1.6), t = dari('ransoem', k, 0); l.position.set(t.x, tinggi(t.x, t.z) + 4.6, t.z); scene.add(l); }

const langit = new THREE.Mesh(new THREE.SphereGeometry(1900, 32, 20), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec3 p;
    float h(vec2 v){ return fract(sin(dot(v, vec2(41.3, 289.1))) * 43758.5); }
    float n(vec2 v){ vec2 i = floor(v), f = fract(v); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    void main(){ float y = max(p.y, 0.);
      vec3 c = mix(vec3(.93,.88,.74), vec3(.38,.61,.80), smoothstep(0., .5, y));
      vec2 q = p.xz / (y + .18) * 1.6; float k = n(q)*.5 + n(q*2.1)*.27 + n(q*4.3)*.15 + n(q*8.7)*.08;
      c = mix(c, vec3(1.,.97,.90), smoothstep(.5, .74, k) * smoothstep(.03, .22, y) * .85);
      gl_FragColor = vec4(c, 1.); }`,
}));
langit.frustumCulled = false; scene.add(langit);

const main = { x: -27, z: -196, y: tinggi(-27, -196), yaw: -0.1, pitch: 0.05, mode: 'mulai', orang: 3, kunci: false }; // kunci: kamera otomatis di belakang pemain
const tokoh = buatTokoh(); scene.add(tokoh);
let penjaga, ramai, bersama, jarakKamera = JARAK, arahTokoh = main.yaw, laju = 0;
const kendara = { jenis: null, laju: 0, setir: 0, miring: 0, tanjak: 0, gas: false };
const dibaca = new Set();
const tombol = new Set();
let dunia, dekat = null, jalan = 0, fokusLama = null;
const stik = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, lihat = { id: null, x: 0, y: 0, geser: 0 };

export function bebas(x, z, y) {
  if (x < BOUNDS.x0 || x > BOUNDS.x1 || z < BOUNDS.z0 || z > BOUNDS.z1) return false;
  return diDek(x, z, y) || !terhalangAlam(x, z) && !dunia.kena(x, z, R) && !ramai?.kena(x, z, kendara.jenis ? 0.5 : 0.3, main.x, main.z);
}

// Tebing lebih curam dari 60 derajat tidak bisa didaki atau dituruni. Ini juga yang menahan pemain di atas jembatan.
function naik(x, z, langkah) {
  if (!bebas(x, z, main.y) || (kendara.jenis && dalamDi(x, z))) return false;
  const h = pijak(x, z, main.y);
  const sambung = diDek(x, z, main.y) !== diDek(main.x, main.z, main.y); // tepi dek boleh selisih sedikit dengan tanah
  if (Math.abs(h - main.y) > (sambung ? 0.35 : 0.01 + langkah * (kendara.jenis ? 1 : 1.75))) return false;
  main.y = h; return true;
}
function gerak(dx, dz) {
  // Per sumbu, dipecah kecil, supaya pemain meluncur di sepanjang dinding.
  const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.12) || 1;
  for (let i = 0; i < n; i++) {
    if (naik(main.x + dx / n, main.z, Math.abs(dx / n))) main.x += dx / n;
    if (naik(main.x, main.z + dz / n, Math.abs(dz / n))) main.z += dz / n;
  }
}

function buka(id) {
  if (id === 'kereta') return kereta.naik();
  $('btn-naik').hidden = id !== 'makitam' && id !== 'stasiun';
  const p = POINTS.find((q) => q.id === id);
  dibaca.add(id);
  $('p-judul').textContent = p.judul; $('p-masa').textContent = p.masa;
  $('p-isi').replaceChildren(...p.isi.map((t) => Object.assign(document.createElement('p'), { textContent: t })));
  $('p-beda').replaceChildren();
  if (p.beda) $('p-beda').append(Object.assign(document.createElement('strong'), { textContent: 'Catatan. ' }), p.beda);
  $('p-sumber').replaceChildren(...p.sumber.map(([nama, href]) => {
    const li = document.createElement('li');
    li.append(Object.assign(document.createElement('a'), { textContent: nama, href, target: '_blank', rel: 'noopener noreferrer' }));
    return li;
  }));
  tampil('panel'); $('panel').scrollTop = 0; hitung();
  if (id === 'silo') sirene();
}

function tampil(mode) {
  main.mode = mode;
  kendara.laju = 0; tombol.clear(); stik.id = null; stik.x = stik.y = 0;
  $('panel').hidden = mode !== 'panel'; $('peta').hidden = mode !== 'peta'; $('mulai').hidden = mode !== 'mulai';
  $('hud').hidden = mode !== 'jalan'; $('film').hidden = mode !== 'kereta';
  if (mode === 'kereta') $('film-suara').textContent = suaraNyala() ? 'Suara: nyala' : 'Suara: mati';
  if (mode === 'panel' || mode === 'peta') { fokusLama = document.activeElement; $(mode).querySelector('.tutup').focus({ preventScroll: true }); }
  else fokusLama?.isConnected && fokusLama.blur();
}

function hitung() { $('hitung').textContent = `${dibaca.size}/${POINTS.length}`; }

// ---------- peta ----------
const PETA = { x0: -310, z0: -405, w: 760, h: 940 }, LP = 1140, TP = 1410;
const px = (x) => ((x - PETA.x0) / PETA.w) * LP, pz = (z) => ((z - PETA.z0) / PETA.h) * TP;
function gambarPeta() {
  const g = $('peta-gambar').querySelector('canvas').getContext('2d'), k = LP / PETA.w;
  const garis = (q) => { g.beginPath(); for (let i = 0; i < q.length; i += 2) g.lineTo(px(q[i]), pz(q[i + 1])); };
  g.lineJoin = g.lineCap = 'round';
  g.fillStyle = '#d3d8b6'; g.fillRect(0, 0, LP, TP);
  g.fillStyle = '#b4c190'; garis(P.taman); g.fill();
  g.strokeStyle = '#7fa1a5'; g.lineWidth = SUNGAI * 2 * k; for (const q of P.sungai) { garis(q); g.stroke(); }
  for (const [w, q] of P.jalan) { g.strokeStyle = w < 2.5 ? '#e6dcc2' : '#f7f2e4'; g.lineWidth = Math.max(2, lebarJalan(w) * k); garis(q); g.stroke(); }
  g.strokeStyle = '#f7f2e4'; g.lineWidth = 5 * k; for (const [, jenis, q] of P.dek) if (jenis !== 1 && jenis !== 3) { garis(q); g.stroke(); }
  g.fillStyle = '#bcae9a'; for (const [, q] of P.bangunan) { garis(q); g.fill(); }
  g.strokeStyle = '#4a443d'; g.lineWidth = 2.5; g.setLineDash([8, 5]); for (const q of [...P.rel, ...P.dek.filter((d) => d[1] === 1 || d[1] === 3).map((d) => d[2])]) { garis(q); g.stroke(); } g.setLineDash([]);
  g.fillStyle = '#8b5546';
  for (const b of dunia.boxes) if (b.peta) { g.save(); g.translate(px(b.x), pz(b.z)); g.rotate(Math.atan2(b.s, b.c)); g.fillRect(-b.hw * k, -b.hd * k, b.hw * 2 * k, b.hd * 2 * k); g.restore(); }
  for (const c of dunia.circles) if (c.peta) { g.beginPath(); g.arc(px(c.x), pz(c.z), Math.max(3, c.r * k), 0, 7); g.fill(); }
  g.save(); g.translate(px(TEMPAT.ransoem.x), pz(TEMPAT.ransoem.z)); g.rotate(-TEMPAT.ransoem.rot); g.fillRect(-17.5 * k, -9.7 * k, 35 * k, 19.4 * k); g.restore();
  g.fillStyle = '#4a443d'; g.font = '600 26px "Source Sans 3", sans-serif'; g.fillText('U', 41, 84); g.beginPath(); g.moveTo(50, 24); g.lineTo(62, 58); g.lineTo(38, 58); g.fill();
}
function bukaPeta() {
  tampil('peta');
  const wadah = $('peta-gambar'), lebar = wadah.clientWidth, sk = lebar / LP, jarak = lebar < 480 ? 20 : 28;
  wadah.querySelectorAll('span, b').forEach((e) => e.remove());
  // Titik di dalam museum digabung menjadi satu pin; pin yang berdempetan digeser sedikit.
  const dalam = POINTS.filter((p) => p.dalam), pin = POINTS.filter((p) => !p.dalam || p === dalam[0]).map((p) => ({
    t: p.dalam ? `${POINTS.indexOf(p) + 1}–${POINTS.indexOf(dalam.at(-1)) + 1}` : POINTS.indexOf(p) + 1, x: px(p.x) * sk, y: pz(p.z) * sk,
    sudah: (p.dalam ? dalam : [p]).every((q) => dibaca.has(q.id)), lebar: p.dalam,
  }));
  for (let n = 0; n < 40; n++) for (const a of pin) for (const b of pin) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = jarak + (a.lebar || b.lebar ? jarak * 0.45 : 0); if (a === b || d >= m) continue;
    const g = (m - d) / 2 / d; a.x -= dx * g; a.y -= dy * g; b.x += dx * g; b.y += dy * g;
  }
  const taruh = (e, x, y) => { e.style.left = `${(x / lebar) * 100}%`; e.style.top = `${(y / (TP * sk)) * 100}%`; wadah.append(e); };
  gambarPemain();
  for (const p of pin) taruh(Object.assign(document.createElement('span'), { textContent: p.t, className: `${p.sudah ? 'sudah' : ''}${p.lebar ? ' lebar' : ''}` }), p.x, p.y);
  const aku = document.createElement('b'); aku.style.transform = `rotate(${-main.yaw}rad)`; taruh(aku, px(main.x) * sk, pz(main.z) * sk);
  $('peta-ket').textContent = dibaca.size === POINTS.length
    ? 'Semua papan sudah Anda baca. Panah biru menunjukkan posisi Anda.'
    : `${dibaca.size} dari ${POINTS.length} papan sudah dibaca. Panah biru menunjukkan posisi Anda. Pilih tempat untuk langsung ke sana.`;
  $('peta-daftar').replaceChildren(...POINTS.map((p, i) => {
    const li = document.createElement('li'), t = document.createElement('button');
    t.append(Object.assign(document.createElement('span'), { textContent: i + 1 }), Object.assign(document.createElement('span'), { textContent: p.judul }), Object.assign(document.createElement('em'), { textContent: dibaca.has(p.id) ? 'dibaca' : '' }));
    t.onclick = () => { keTitik(p.id); tampil('jalan'); };
    li.append(t); return li;
  }));
}
// Pemain lain di peta, diperbarui selama peta terbuka. Namanya di daftar bisa dipilih untuk menyusul.
function gambarPemain() {
  const orang = bersama?.daftar() ?? [], wadah = $('peta-gambar'), daftar = $('peta-pemain'), kunci = orang.map((o) => o.kunci + o.nama).join();
  wadah.querySelectorAll('i').forEach((e) => e.remove());
  for (const o of orang) {
    const e = document.createElement('i'); e.append(Object.assign(document.createElement('em'), { textContent: o.nama }));
    e.style.left = `${(px(o.x) / LP) * 100}%`; e.style.top = `${(pz(o.z) / TP) * 100}%`; wadah.append(e);
  }
  $('peta-bersama').hidden = !orang.length;
  if (daftar.dataset.kunci === kunci) return;
  daftar.dataset.kunci = kunci;
  daftar.replaceChildren(...orang.map((o) => {
    const li = document.createElement('li'), t = document.createElement('button');
    t.append(Object.assign(document.createElement('span'), { textContent: o.nama }), Object.assign(document.createElement('em'), { textContent: 'susul' }));
    t.onclick = () => susul(o.kunci) && tampil('jalan'); li.append(t); return li;
  }));
}
function susul(kunci) {
  const o = bersama.daftar().find((p) => p.kunci === kunci); if (!o) return false;
  bersama.turun();
  if (dalamDi(o.x, o.z)) gantiKendaraan(null);
  for (const d of [1.8, 2.6, 3.6, 5]) for (let k = 0; k < 8; k++) { // mulai dari belakangnya
    const a = o.yaw + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * (Math.PI / 4), x = o.x + Math.sin(a) * d, z = o.z + Math.cos(a) * d, y = pijak(x, z, o.y + 0.5);
    if (Math.abs(y - o.y) > 1 || dalamDi(x, z) !== dalamDi(o.x, o.z) || !bebas(x, z, o.y + 0.5)) continue;
    Object.assign(main, { x, z, y, yaw: a, pitch: -0.08 }); arahTokoh = a; kendara.laju = kendara.setir = 0; return true;
  }
  return false;
}
// Semua pemain mulai di tempat yang sama, jadi yang datang belakangan bergeser sedikit.
function geserMulai() {
  const orang = bersama.daftar(), penuh = (x, z) => orang.some((o) => Math.hypot(o.x - x, o.z - z) < 1.1), { x, z } = main;
  for (let k = 0; k < 40 && penuh(main.x, main.z); k++) {
    const a = k * 2.4, d = 1 + k * 0.12, nx = x + Math.cos(a) * d, nz = z + Math.sin(a) * d;
    if (!penuh(nx, nz) && bebas(nx, nz)) Object.assign(main, { x: nx, z: nz, y: tinggi(nx, nz) });
  }
}
// Nama hanya ditanyakan saat bermain lewat server sendiri; di artifact namanya dari akun Claude.
try { $('nama').value = localStorage.getItem('nama') || ''; } catch { /* penyimpanan dimatikan */ }
function beriNama() {
  const n = $('nama').value.trim(); bersama.namai(n); $('nama').blur();
  try { localStorage.setItem('nama', n); } catch { /* penyimpanan dimatikan */ }
}
$('nama').onkeydown = (e) => { if (e.key === 'Enter' && !$('btn-mulai').disabled) $('btn-mulai').click(); };
function saatPemainBerubah(orang) {
  const n = orang.length; $('btn-salam').firstElementChild.textContent = n ? 'Lambai' : 'Pemain'; $('jumlah').textContent = n + 1;
  if (bersama) $('hadir').textContent = bersama.status();
  if (main.mode === 'peta') gambarPemain();
}
export function keTitik(id) {
  bersama?.turun();
  const p = POINTS.find((q) => q.id === id);
  for (const d of [2.1, 1.7, 1.3, 2.8]) {
    const x = p.x + Math.sin(p.rot) * d, z = p.z + Math.cos(p.rot) * d;
    if (bebas(x, z)) { Object.assign(main, { x, z, y: tinggi(x, z), yaw: p.rot, pitch: -0.12 }); arahTokoh = p.rot; if (p.dalam) gantiKendaraan(null); kendara.laju = kendara.setir = 0; return true; }
  }
  return false;
}

// ---------- masukan ----------
const TOMBOL = { KeyW: 'maju', ArrowUp: 'maju', KeyS: 'mundur', ArrowDown: 'mundur', KeyA: 'kiri', KeyD: 'kanan', ArrowLeft: 'putarKiri', ArrowRight: 'putarKanan', ShiftLeft: 'lari', ShiftRight: 'lari' };
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Escape' && (main.mode === 'panel' || main.mode === 'peta')) return tampil('jalan');
  if (e.code === 'Tab' && (main.mode === 'panel' || main.mode === 'peta')) {
    const f = [...$(main.mode).querySelectorAll('button, a')], i = f.indexOf(document.activeElement);
    if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    return;
  }
  if (e.repeat && !TOMBOL[e.code]) return;
  if (main.mode === 'panel' && e.code === 'KeyE') return tampil('jalan');
  if (main.mode === 'peta' && e.code === 'KeyM') return tampil('jalan');
  if (main.mode !== 'jalan') return;
  if (e.code === 'KeyE' && dekat) return buka(dekat.id);
  if (e.code === 'KeyM') return bukaPeta();
  if (e.code === 'KeyV') return gantiKamera();
  if (e.code === 'KeyB') return gantiKendaraan();
  if (e.code === 'KeyC') return gantiArah();
  if (e.code === 'KeyH') return salam();
  if (e.code === 'KeyG') return naikTurun();
  if (TOMBOL[e.code]) { tombol.add(TOMBOL[e.code]); e.preventDefault(); }
});
addEventListener('keyup', (e) => tombol.delete(TOMBOL[e.code]));
addEventListener('blur', () => tombol.clear());

const kanvas = $('gl');
kanvas.addEventListener('pointerdown', (e) => {
  if (main.mode === 'panel') return tampil('jalan');
  if (main.mode !== 'jalan') return;
  kanvas.setPointerCapture(e.pointerId);
  if (e.pointerType === 'touch' && e.clientX < innerWidth * 0.45 && e.clientY > innerHeight * 0.4 && stik.id === null) {
    Object.assign(stik, { id: e.pointerId, ox: e.clientX, oy: e.clientY });
  } else if (lihat.id === null) Object.assign(lihat, { id: e.pointerId, x: e.clientX, y: e.clientY, geser: 0 });
});
kanvas.addEventListener('pointermove', (e) => {
  if (e.pointerId === stik.id) {
    const dx = (e.clientX - stik.ox) / 52, dy = (e.clientY - stik.oy) / 52, l = Math.max(1, Math.hypot(dx, dy));
    stik.x = dx / l; stik.y = dy / l;
  } else if (e.pointerId === lihat.id) {
    const dx = e.clientX - lihat.x, dy = e.clientY - lihat.y, s = e.pointerType === 'touch' ? 0.0058 : 0.0038;
    main.yaw += dx * s; main.pitch = THREE.MathUtils.clamp(main.pitch + dy * s, -1.1, 1.25);
    lihat.x = e.clientX; lihat.y = e.clientY; lihat.geser += Math.abs(dx) + Math.abs(dy);
  }
});
const sinar = new THREE.Raycaster();
const lepas = (e) => {
  if (e.pointerId === stik.id) { stik.id = null; stik.x = stik.y = 0; }
  if (e.pointerId === lihat.id) {
    lihat.id = null;
    if (e.type === 'pointerup' && lihat.geser < 6 && dekat) {
      sinar.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), camera);
      if (sinar.ray.distanceToPoint(new THREE.Vector3(dekat.x, tinggi(dekat.x, dekat.z) + 1.1, dekat.z)) < 0.9) buka(dekat.id);
    }
  }
};
kanvas.addEventListener('pointerup', lepas);
kanvas.addEventListener('pointercancel', lepas);

document.querySelectorAll('[data-tutup]').forEach((t) => { t.onclick = () => tampil('jalan'); });
$('btn-baca').onclick = () => dekat && buka(dekat.id);
$('btn-peta').onclick = bukaPeta;
// Sendirian: tombolnya menjelaskan keadaan sambungan. Ada orang lain: melambaikan tangan.
const salam = () => (bersama.daftar().length ? bersama.lambaikan() : bersama.beriTahu());
$('btn-salam').onclick = salam;
function gantiKamera(ke = main.orang === 3 ? 1 : 3) {
  main.orang = ke; jarakKamera = 0.8;
  $('btn-kamera').lastElementChild.textContent = ke === 3 ? 'ketiga' : 'pertama';
}
$('btn-kamera').onclick = () => gantiKamera();
function gantiArah(ke = !main.kunci) {
  main.kunci = ke; if (!ke && !kendara.jenis) arahTokoh = main.yaw;
  $('btn-arah').lastElementChild.textContent = ke ? 'otomatis' : 'bebas';
}
$('btn-arah').onclick = () => gantiArah();
// ---------- membonceng motor pemain lain ----------
function naikTurun() {
  if (bersama.membonceng()) return turunMotor();
  const c = bersama.calon(); if (!c || diDalam()) return;
  bersama.bonceng(c.i); const p = bersama.pengemudi(); if (p) main.yaw = p.yaw; yawMotor = p?.yaw ?? null; stik.x = stik.y = 0;
}
let yawMotor = null;
function turunMotor(pesan) {
  const p = bersama.pengemudi();
  if (!pesan && p && Math.abs(p.laju) > 4) return bersama.kabar('Tunggu sampai motornya pelan');
  bersama.turun(); yawMotor = null; if (pesan) bersama.kabar(pesan);
  const { x, y, z } = main, a0 = arahTokoh;
  for (const d of [1, 1.5, 2.2, 3]) for (const k of [-1, 1, -2, 2, 3, 0]) { // ke kiri motor dulu, sisi trotoar
    const a = a0 + k * (Math.PI / 2) * (Math.abs(k) === 2 ? 0.7 : 1), nx = x + Math.sin(a) * d, nz = z + Math.cos(a) * d, ny = pijak(nx, nz, y + 0.5);
    if (Math.abs(ny - y) < 1 && bebas(nx, nz, y + 0.5)) { Object.assign(main, { x: nx, z: nz, y: ny }); return; }
  }
}
// Pembonceng mengikuti motor; kamera ikut berputar tetapi tetap bisa menoleh.
function ikutMotor() {
  if (!bersama.membonceng()) return;
  if (main.mode === 'kereta') return bersama.turun();
  const p = bersama.pengemudi(); if (!p) return turunMotor('Anda turun dari motor');
  if (bersama.penuh()) return turunMotor('Jok belakangnya sudah terisi');
  if (yawMotor !== null) main.yaw += Math.atan2(Math.sin(p.yaw - yawMotor), Math.cos(p.yaw - yawMotor));
  yawMotor = arahTokoh = p.yaw; main.x = p.x + Math.sin(p.yaw) * 0.5; main.z = p.z + Math.cos(p.yaw) * 0.5; main.y = pijak(main.x, main.z, p.y + 0.3);
}
function tombolBonceng() {
  const ikut = bersama.membonceng(), c = ikut || main.mode !== 'jalan' ? null : bersama.calon(), t = ikut ? 'Turun dari motor' : c && !diDalam() ? `Naik motor ${c.nama}` : '', e = $('btn-bonceng');
  e.hidden = !t; const isi = t && !sentuh ? `${t} (G)` : t; if (e.textContent !== isi) e.textContent = isi;
}
$('btn-bonceng').onclick = naikTurun;
// Urutan: jalan kaki, sepeda, motor. Di dalam museum hanya bisa berjalan kaki.
const URUTAN = [null, ...Object.keys(KENDARAAN)];
function gantiKendaraan(ke = URUTAN[(URUTAN.indexOf(kendara.jenis) + 1) % URUTAN.length]) {
  if (ke && diDalam()) return;
  if (bersama?.membonceng()) return turunMotor();
  if (ke && !kendara.jenis) arahTokoh = main.yaw;
  Object.assign(kendara, { jenis: ke, laju: 0, setir: 0, miring: 0, tanjak: 0, gas: false });
  $('btn-kendaraan').lastElementChild.textContent = ke || 'kaki'; $('btn-kendaraan').firstElementChild.hidden = !!ke;
}
$('btn-kendaraan').onclick = () => gantiKendaraan();
$('btn-suara').onclick = (e) => {
  const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
  e.currentTarget.setAttribute('aria-pressed', on); e.currentTarget.textContent = `Suara: ${on ? 'nyala' : 'mati'}`; setSuara(on);
};
$('btn-mulai').onclick = () => { mulaiSuara(); beriNama(); geserMulai(); tampil('jalan'); };
$('cara').textContent = sentuh
  ? 'Geser jempol kiri untuk berjalan, jempol kanan untuk melihat sekeliling.'
  : 'W A S D atau panah untuk berjalan, seret mouse untuk melihat, Shift untuk lari, E untuk membaca. B untuk naik sepeda atau motor, V untuk ganti kamera, C untuk kamera otomatis atau bebas, M untuk peta. Kalau ada pemain lain, H untuk melambaikan tangan dan G untuk naik ke motornya.';

// ---------- putaran utama ----------
let lama = performance.now(), fase = 0, terakhir = '', petaLagi = 0;
function bingkai(kini) {
  const dt = Math.min((kini - lama) / 1000, 0.05); lama = kini;
  bersama.maju(dt); ikutMotor();
  if (main.mode === 'jalan') langkahPemain(dt);
  if (main.mode === 'mulai') {
    const t = tenang ? 0 : Math.sin(kini / 9000) * 0.12;
    camera.position.set(-31, tinggi(-31, -182) + 10, -182); camera.rotation.set(0.03, -0.12 + t, 0);
  } else if (main.mode === 'kereta') kereta.kamera(dt);
  else {
    camera.rotation.set(main.pitch, main.yaw, 0);
    if (main.orang === 3) kameraKetiga(dt);
    else camera.position.set(main.x, main.y + TINGGI + (tenang ? 0 : Math.sin(fase * 2) * 0.025), main.z);
  }
  if (main.mode !== 'mulai') gambarTokoh(dt);
  tokoh.visible = main.mode !== 'mulai' && main.mode !== 'kereta' && (main.orang === 3 ? jarakKamera > 0.75 : !!kendara.jenis);
  const tumpang = bersama.pengemudi();
  bunyiKendaraan(main.mode === 'jalan' ? (tumpang ? 'motor' : kendara.jenis) : null, Math.abs(tumpang ? tumpang.laju : kendara.laju), tumpang ? tumpang.laju > 1 : kendara.gas, dt);
  ramai.jalan(dt, kini / 1000);
  kendara.kaki = main.mode === 'jalan' ? laju : 0; bersama.jalan(dt); tombolBonceng();
  if (main.mode === 'peta' && kini > petaLagi) { petaLagi = kini + 500; gambarPemain(); }
  sapaan();
  bayangan(camera.position.x, camera.position.z);
  for (const f of dunia.flags) {
    f.rotation.y = kini / 1400;
    f.visible = !dibaca.has(f.userData.id) && Math.hypot(f.position.x - main.x, f.position.z - main.z) > 3.4;
  }
  suasana(dt, jarakSungai(main.x, main.z), diDalam());
  langit.position.copy(camera.position); // tanpa ini sisi jauhnya terpotong batas pandang
  renderer.render(scene, camera);
}
// Kamera di belakang bahu kanan. Mendekat bila ada tembok, atap, atau tanah di antaranya, lalu mundur lagi perlahan.
const arah = new THREE.Vector3();
function kameraKetiga(dt) {
  const kx = main.x, ky = main.y + 1.62, kz = main.z, bahu = camera.aspect < 0.8 ? 0.22 : kendara.jenis ? 0.35 : 0.5;
  arah.set(bahu, 0.28, diDalam() ? 2.5 : KENDARAAN[bersama.membonceng() ? 'motor' : kendara.jenis]?.kamera ?? JARAK).applyEuler(camera.rotation);
  const l = arah.length(); arah.divideScalar(l);
  let d = Math.max(0.3, penjaga.tembok.sinar(kx, ky, kz, arah.x, arah.y, arah.z, l + 0.3) - 0.3);
  for (let t = 0.6; t < d; t += 0.3) if (ky + arah.y * t < pijak(kx + arah.x * t, kz + arah.z * t, main.y) + 0.35) { d = t - 0.3; break; }
  jarakKamera = d < jarakKamera ? d : jarakKamera + (d - jarakKamera) * Math.min(1, dt * 5);
  camera.position.set(kx + arah.x * jarakKamera, ky + arah.y * jarakKamera, kz + arah.z * jarakKamera);
}
function gambarTokoh(dt) {
  const kx = main.x, kz = main.z, p = bersama.pengemudi();
  if (p) { // duduk di motor pemain lain
    tokoh.position.set(p.x, p.y, p.z);
    return tokoh.userData.gerak(dt, 0, fase, p.yaw, [0, 1, 0], { jenis: 'motor', bonceng: true, miring: p.miring, tanjak: p.tanjak }, main.orang === 3, bersama.lambai());
  }
  // Permukaan jalan digambar sedikit di atas tanah, jadi telapak kaki dicari dengan sinar ke bawah.
  penjaga.lantai.n = [0, 1, 0];
  const h = penjaga.lantai.sinar(kx, main.y + 0.5, kz, 0, -1, 0, 0.6);
  tokoh.position.set(kx, (h < 0.6 ? main.y + 0.5 - h : main.y) + (kendara.jenis ? 0.03 : 0.01), kz);
  tokoh.userData.gerak(dt, main.mode === 'jalan' ? laju : 0, fase, arahTokoh, penjaga.lantai.n, kendara.jenis && kendara, main.orang === 3, bersama.lambai());
}
// Warga yang didekati menyapa. Kalimatnya menunjuk papan terdekat yang belum dibaca.
const ARAH8 = ['timur', 'tenggara', 'selatan', 'barat daya', 'barat', 'barat laut', 'utara', 'timur laut'], titikSapa = new THREE.Vector3();
let penyapa = null, giliran = 0;
function sapaan() {
  const o = main.mode === 'jalan' && Math.abs(kendara.laju) < 3 ? ramai.terdekat(2.8) : null, e = $('sapa');
  if (o !== penyapa) {
    penyapa = o; e.hidden = !o;
    if (o) {
      o.lambai = 1.6;
      const p = POINTS.filter((q) => !dibaca.has(q.id) && !q.dalam).map((q) => [q, Math.hypot(q.x - main.x, q.z - main.z)]).sort((a, b) => a[1] - b[1])[0];
      const arah = p && ARAH8[(Math.round(Math.atan2(p[0].z - main.z, p[0].x - main.x) / (Math.PI / 4)) + 8) % 8];
      const salam = ['Halo!', 'Selamat datang di Sawahlunto!', 'Selamat jalan-jalan!'][giliran++ % 3];
      e.textContent = p && p[1] > 8 ? `${salam} Papan “${p[0].judul}” kira-kira ${Math.round(p[1] / 10) * 10} meter ke ${arah}.` : salam;
    }
  }
  if (!o) return;
  titikSapa.set(o.x, o.y + (o.pose === 'duduk' ? 1.75 : 2.1), o.z).project(camera);
  e.style.visibility = titikSapa.z < 1 ? '' : 'hidden';
  const t = e.offsetWidth / 2 + 8;
  e.style.left = `${THREE.MathUtils.clamp((titikSapa.x * 0.5 + 0.5) * innerWidth, t, innerWidth - t)}px`; e.style.top = `${THREE.MathUtils.clamp((0.5 - titikSapa.y * 0.5) * innerHeight, 180, innerHeight - 160)}px`;
}
const dalamDi = (a, b) => { const [x, z] = lokal('ransoem', a, b); return Math.abs(x) < 15 && Math.abs(z) < 7.5; };
const diDalam = () => dalamDi(main.x, main.z);

// Sepeda dan motor: f = gas (+) atau rem/mundur (-), s = belok kanan (+). Kamera ikut berputar bersama kendaraan.
function berkendara(dt, f, s) {
  const K = KENDARAAN[kendara.jenis], k = kendara, tuju = f > 0 ? f * K.maks : f < 0 && k.laju < 0.3 ? f * K.mundur : 0;
  const ubah = f < 0 && k.laju > 0.3 ? K.rem : f && Math.abs(tuju) > Math.abs(k.laju) ? K.gas * (1.15 - Math.min(1, Math.abs(k.laju) / K.maks)) + 0.4 : K.luncur;
  k.laju += THREE.MathUtils.clamp(tuju - k.laju, -ubah * dt, ubah * dt); k.gas = f > 0.05;
  const v = Math.abs(k.laju), batas = Math.min(0.6, Math.atan((K.poros * 6.5) / (v * v + 0.01))); // makin kencang, setang makin sedikit
  k.setir += (-s * batas - k.setir) * Math.min(1, dt * 7);
  const putar = (k.laju / K.poros) * Math.tan(k.setir) - s * 0.9 * Math.max(0, 1 - v / 1.2); // saat diam digeser dengan kaki
  const x = main.x, z = main.z, si = Math.sin(arahTokoh), co = Math.cos(arahTokoh), d = k.laju * dt, h = Math.sign(k.laju) * K.hidung;
  if (d) {
    const hx = x - si * (h + d), hz = z - co * (h + d), dek = diDek(hx, hz, main.y);
    if (dalamDi(hx, hz) || (!dek && (dunia.kena(hx, hz, 0.22) || ramai.kena(hx, hz, 0.2, x - si * h, z - co * h))) || Math.abs(pijak(hx, hz, main.y) - main.y) > 1) k.laju = 0;
    else {
      gerak(-si * d, -co * d);
      const maju = Math.hypot(main.x - x, main.z - z); if (maju < Math.abs(d) * 0.6) k.laju = (Math.sign(d) * maju) / dt;
    }
  }
  arahTokoh += putar * dt; main.yaw += putar * dt;
  if (lihat.id === null && !main.kunci) main.yaw += Math.atan2(Math.sin(arahTokoh - main.yaw), Math.cos(arahTokoh - main.yaw)) * Math.min(1, dt * 0.5 * v);
  const muka = pijak(main.x - si * 0.55, main.z - co * 0.55, main.y), blk = pijak(main.x + si * 0.55, main.z + co * 0.55, main.y);
  k.tanjak += (Math.atan2(THREE.MathUtils.clamp(muka - blk, -0.8, 0.8), 1.1) - k.tanjak) * Math.min(1, dt * 9);
  k.miring += (THREE.MathUtils.clamp(Math.atan((k.laju * putar) / 9.8), -0.5, 0.5) - k.miring) * Math.min(1, dt * 7);
  laju = 0;
}

function langkahPemain(dt) {
  const kakiKunci = main.kunci && !kendara.jenis && !bersama.membonceng(), putarTombol = (tombol.has('putarKanan') ? 1 : 0) - (tombol.has('putarKiri') ? 1 : 0);
  if (!kendara.jenis && !main.kunci) main.yaw -= 1.9 * dt * putarTombol;
  let f = (tombol.has('maju') ? 1 : 0) - (tombol.has('mundur') ? 1 : 0) - stik.y;
  let s = (tombol.has('kanan') ? 1 : 0) - (tombol.has('kiri') ? 1 : 0) + stik.x;
  if (kakiKunci) { // kamera otomatis: kiri dan kanan memutar badan, mundur tanpa berbalik
    const p = THREE.MathUtils.clamp(s + putarTombol, -1, 1) * 2.3 * dt; arahTokoh -= p; main.yaw -= p; s = 0;
  }
  if (kendara.jenis) berkendara(dt, f, THREE.MathUtils.clamp(s + putarTombol, -1, 1));
  if (main.kunci && lihat.id === null) { // setelah diseret, pandangan kembali ke belakang pemain
    main.yaw += Math.atan2(Math.sin(arahTokoh - main.yaw), Math.cos(arahTokoh - main.yaw)) * Math.min(1, dt * 7);
    if (f) main.pitch += (-0.08 - main.pitch) * Math.min(1, dt * 2.5);
  }
  const l = kendara.jenis || bersama.membonceng() ? 0 : Math.hypot(f, s);
  if (l > 1) { f /= l; s /= l; }
  const v = (tombol.has('lari') || (sentuh && l > 0.95) ? 9 : 4.4) * dt;
  laju = 0;
  if (l > 0.05) {
    const hadap = kakiKunci ? arahTokoh : main.yaw, x = main.x, z = main.z, si = Math.sin(hadap), co = Math.cos(hadap);
    gerak((-si * f + co * s) * v, (-co * f - si * s) * v);
    const d = Math.hypot(main.x - x, main.z - z);
    fase += d * 1.9; jalan += d; laju = d / dt;
    const tuju = kakiKunci ? arahTokoh : main.yaw + Math.atan2(-s, f), beda = Math.atan2(Math.sin(tuju - arahTokoh), Math.cos(tuju - arahTokoh));
    arahTokoh += beda * Math.min(1, dt * 11);
    if (jalan > 1.65) { jalan = 0; langkah(diDalam()); }
  }
  $('stik').firstElementChild.style.transform = `translate(${stik.x * 38}px, ${stik.y * 38}px)`;
  dekat = null;
  let min = 3.4;
  for (const p of POINTS) { const d = Math.hypot(p.x - main.x, p.z - main.z); if (d < min && !!p.dalam === diDalam()) { min = d; dekat = p; } }
  ingatRambu(1 / 60, main, kendara);
  if (kereta.dekat() && !diDalam() && (!dekat || min > 1.6)) dekat = kereta;
  const area = namaTempat(main.x, main.z);
  $('btn-kendaraan').disabled = diDalam();
  const kunci = area + (dekat?.id || '');
  if (kunci !== terakhir) {
    terakhir = kunci; $('lokasi').textContent = area;
    $('btn-baca').hidden = !dekat;
    if (dekat) $('btn-baca').textContent = `${dekat === kereta ? '' : 'Baca: '}${dekat.judul}${sentuh ? '' : ' (E)'}`;
  }
}

function ukur() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 0.8 ? 78 : 66; camera.updateProjectionMatrix();
}
addEventListener('resize', ukur);

async function siap() {
  // Tulisan di papan digambar ke kanvas, jadi huruf harus dimuat lebih dulu.
  await Promise.allSettled(['700 40px "Zilla Slab"', '500 40px "Zilla Slab"', '600 40px "Source Sans 3"'].map((f) => document.fonts.load(f)));
  await new Promise((r) => setTimeout(r, 30));
  dunia = buildWorld(scene, sentuh, { main, kendara, camera, tampil, gantiKendaraan, tenang }); penjaga = buatPenjaga(scene);
  ramai = buatKeramaian(scene, { dunia, penjaga, main, camera, kendara, sentuh, batas: BOUNDS, klakson, bunyiLalu, arah: () => arahTokoh });
  bersama = buatBersama(scene, { main, kendara, camera, tokoh, penjaga, batas: BOUNDS, sentuh, arah: () => arahTokoh, saatBerubah: saatPemainBerubah, saatServer: () => { $('baris-nama').hidden = false; } });
  saatPemainBerubah(bersama.daftar());
  ukur(); hitung(); gambarPeta();
  renderer.shadowMap.autoUpdate = false;
  renderer.setAnimationLoop(bingkai);
  $('btn-mulai').disabled = false; $('btn-mulai').textContent = 'Mulai berjalan';
  window.__uji = { main, dunia, bebas, keTitik, buka, tampil, POINTS, BOUNDS, info: renderer.info, dibaca, camera, scene, THREE, pijak, diDek, gerak, gantiKamera, gantiKendaraan, gantiArah, kendara, arah: (v) => (v === undefined ? arahTokoh : (arahTokoh = main.yaw = v)), tokoh, penjaga, ramai, bersama, susul, jarakKamera: () => jarakKamera };
}
siap();

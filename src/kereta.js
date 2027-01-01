import * as THREE from 'three';
import { M, sign } from './materials.js';
import { tinggi } from './kota.js';
import { FILM_BAB, gambarFilm } from './film.js';
import { suaraNyala, peluitKereta, desisUap } from './audio.js';

const $ = (id) => document.getElementById(id);

// Gerbong Mak Itam yang bisa dinaiki.
const GERBONG = { x: -77, z: 128.62, rot: Math.atan2(23, 70) };
// Titik interaksi dan kendali film; terisi setelah gerbongMakItam() dipanggil.
export let kereta = null;

// pemain = { main, kendara, camera, tampil, gantiKendaraan, tenang } dari main.js.
export function gerbongMakItam(b, put, scene, sentuh, { main, kendara, camera, tampil, gantiKendaraan, tenang }) {
  let y = tinggi(GERBONG.x, GERBONG.z) + 0.06,
    layar = document.createElement('canvas');
  layar.width = sentuh ? 960 : 1280;
  layar.height = (layar.width * 9) / 16;
  b.at(
    GERBONG.x,
    GERBONG.z,
    GERBONG.rot,
    () => {
      b.box(M.iron, 2.5, 0.22, 11.4, 0, 0.72, 0);
      b.box(M.woodDark, 2.5, 0.06, 11, 0, 0.94, 0);
      for (let e of [-3.6, 3.6]) {
        b.box(M.iron, 1.7, 0.3, 2.3, 0, 0.42, e);
        for (let t of [-0.75, 0.75]) for (let r of [-1, 1]) b.cyl(M.iron, 0.42, 0.42, 0.12, r * 0.62, 0.42, e + t, 16, 0, Math.PI / 2);
      }
      for (let e of [-5.75, 5.75]) for (let t of [-0.8, 0.8]) b.cyl(M.iron, 0.18, 0.18, 0.3, t, 0.95, e, 12, Math.PI / 2);
      for (let e of [-1, 1]) {
        b.box(M.tosca, 0.08, 0.92, 11, e * 1.27, 0.95, 0);
        b.box(M.kuning, 0.1, 0.1, 11, e * 1.27, 1.86, 0);
        b.box(M.kuning, 0.08, 0.34, 11, e * 1.27, 2.9, 0);
        for (let t = 0; t <= 9; t++) b.box(M.kuning, 0.09, 1, t % 9 ? 0.12 : 0.3, e * 1.27, 1.92, -5.4 + t * 1.2);
        for (let t = 0; t < 6; t++) {
          let r = -3.6 + t * 1.15;
          b.box(M.wood, 0.78, 0.08, 0.46, e * 0.82, 1.36, r);
          b.box(M.wood, 0.78, 0.62, 0.07, e * 0.82, 1.4, r - 0.25);
          b.box(M.iron, 0.06, 0.4, 0.4, e * 0.5, 0.96, r);
        }
      }
      b.box(M.tosca, 2.6, 2.3, 0.08, 0, 0.95, 5.46);
      b.box(M.woodDark, 2.44, 2.24, 0.05, 0, 0.98, 5.39);
      b.box(M.tosca, 0.85, 2.3, 0.08, -0.88, 0.95, -5.46);
      b.box(M.tosca, 0.85, 2.3, 0.08, 0.88, 0.95, -5.46);
      b.box(M.kuning, 2.6, 0.35, 0.08, 0, 2.9, -5.46);
      for (let e = 0; e < 8; e++) {
        let t = ((e + 0.5) * Math.PI) / 8;
        b.box(M.roofKarat, 0.62, 0.07, 11.8, Math.cos(t) * 1.42, 3.2 + Math.sin(t) * 0.5, 0, 0, 0, Math.atan((-0.5 * Math.cos(t)) / (1.42 * Math.sin(t))));
      }
      b.box(M.cream, 2.5, 0.04, 10.9, 0, 3.2, 0);
      for (let e of [-3, 0, 3]) b.add(M.lamp, new THREE.SphereGeometry(0.1, 10, 8), 0, 3.12, e);
      b.box(M.black, 2.3, 1.36, 0.06, 0, 1.5, 5.34);
      for (let e of [-1, 1]) {
        b.box(M.iron, 0.7, 0.06, 0.9, e * 1.5, 0.62, -4.8);
        b.box(M.iron, 0.7, 0.06, 0.9, e * 1.72, 0.3, -4.8);
        for (let t of [-0.5, 0.5]) b.box(M.nickel, 0.05, 1.2, 0.05, e * 1.36, 1, -4.8 + t);
      }
      for (let e of [-1, 1]) put(sign('MAK ITAM · NAIK DI SINI', { w: 3.6, h: 0.42, bg: '#1f1f1f', fg: '#e8b92e' }), e * 1.33, 1.42, 0, (e * Math.PI) / 2);
      b.solid(2.7, 11.6, 0, 0, true);
    },
    y,
  );
  let tex = new THREE.CanvasTexture(layar);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  let bid = new THREE.Mesh(new THREE.PlaneGeometry(2.16, 1.215), new THREE.MeshBasicMaterial({ map: tex, fog: false, toneMapped: false }));
  bid.position.set(GERBONG.x + Math.sin(GERBONG.rot) * 5.3, y + 2.18, GERBONG.z + Math.cos(GERBONG.rot) * 5.3);
  bid.rotation.y = GERBONG.rot + Math.PI;
  scene.add(bid);
  let g = layar.getContext('2d'),
    bab = 0,
    t = 0,
    T = 0,
    berputar = false,
    habis = false,
    lalu = 0,
    bicara = false,
    yaw = 0,
    pitch = 0,
    seret = null,
    jam = 0,
    desah = 0,
    batasBicara = 0,
    el = (e) => $('film-' + e),
    gambar = () => {
      g.setTransform(layar.width / 1280, 0, 0, layar.width / 1280, 0, 0);
      gambarFilm(g, bab, t, T, tenang);
      tex.needsUpdate = true;
    },
    suaraId = () => window.speechSynthesis?.getVoices().find((e) => /^id/i.test(e.lang)),
    diam = () => {
      try {
        window.speechSynthesis?.cancel();
      } catch {}
      bicara = false;
    },
    ucap = () => {
      diam();
      let e = suaraNyala() && suaraId();
      if (!e) return;
      let n = new SpeechSynthesisUtterance(FILM_BAB[bab].s);
      n.voice = e;
      n.lang = e.lang;
      n.rate = 1;
      bicara = n;
      batasBicara = 0;
      n.onend = n.onerror = () => {
        bicara === n && (bicara = false);
      };
      speechSynthesis.speak(n);
    },
    perbarui = () => {
      el('bab').textContent = `${bab + 1}/${FILM_BAB.length} · ${FILM_BAB[bab].j}`;
      el('teks').textContent = FILM_BAB[bab].s;
      el('putar').textContent = habis ? 'Putar lagi' : berputar ? 'Jeda' : 'Putar';
      el('mundur').disabled = !bab;
      el('maju').disabled = bab === FILM_BAB.length - 1;
    },
    ke = (e, n = true) => {
      bab = e;
      t = 0;
      habis = false;
      berputar = n;
      n ? ucap() : diam();
      (e === 0 || e === 4 || e === 8) && n && peluitKereta(0.4);
      perbarui();
      gambar();
    },
    jeda = () => {
      habis ? ke(0) : ((berputar = !berputar), berputar ? ucap() : diam(), perbarui());
    },
    penuh = (e) => {
      let n = el('penuh');
      n.setAttribute('aria-pressed', e);
      n.textContent = e ? 'Lihat gerbong' : 'Layar penuh';
      $('film').classList.toggle('penuh', e);
      el('layar').hidden = !e;
      e && el('layar').append(layar);
    };
  layar.setAttribute('role', 'img');
  layar.setAttribute('aria-label', 'Film animasi sejarah kereta Mak Itam');
  bab = 0;
  t = 3;
  g.fillStyle = '#2b2927';
  g.fillRect(0, 0, layar.width, layar.height);
  kereta = {
    id: 'kereta',
    x: GERBONG.x,
    z: GERBONG.z,
    judul: 'Naik kereta Mak Itam',
    dekat() {
      let e = main.x - GERBONG.x,
        n = main.z - GERBONG.z,
        r = Math.cos(GERBONG.rot),
        o = Math.sin(GERBONG.rot);
      return !kendara.jenis && Math.abs(e * r - n * o) < 3.4 && Math.abs(e * o + n * r) < 6.6 && Math.abs(main.y - y) < 2;
    },
    naik() {
      gantiKendaraan(null);
      yaw = pitch = 0;
      tampil('kereta');
      penuh(false);
      document.fonts?.ready.then(gambar);
      jam = performance.now();
      ke(0);
      el('putar').focus({ preventScroll: true });
    },
    turun() {
      diam();
      berputar = false;
      penuh(false);
      tampil('jalan');
    },
    kamera(e) {
      let kini = performance.now();
      e = Math.min((kini - jam) / 1e3, 2);
      jam = kini;
      T += e;
      if (berputar && !document.hidden) {
        t += e;
        desah -= e;
        if (desah < 0) {
          desisUap();
          desah = bab === 9 ? 0.9 : 0.42;
        }
        let n = FILM_BAB[bab].d;
        if (t >= n) {
          if (bicara && (batasBicara += e) < 9) t = Math.min(t, n + 9);
          else if (bab < FILM_BAB.length - 1) ke(bab + 1);
          else {
            berputar = false;
            habis = true;
            diam();
            perbarui();
          }
        }
        lalu += e;
        if (lalu > 1 / 24) {
          lalu = 0;
          gambar();
        }
        el('isi').style.width = `${((FILM_BAB.slice(0, bab).reduce((e, t) => e + t.d, 0) + Math.min(t, n)) / FILM_BAB.reduce((e, t) => e + t.d, 0)) * 100}%`;
      }
      let r = THREE.MathUtils.clamp((1.68 / camera.aspect) * 1.3, 2, 8.6),
        o = 5.3 - r,
        s = tenang || !berputar ? 0 : 1,
        l = Math.sin(T * 7.4) * 0.006 * s,
        u = Math.sin(T * 3.1) * 0.004 * s;
      camera.position.set(
        GERBONG.x + Math.sin(GERBONG.rot) * o + Math.cos(GERBONG.rot) * u,
        y + 2.24 + l,
        GERBONG.z + Math.cos(GERBONG.rot) * o - Math.sin(GERBONG.rot) * u,
      );
      camera.rotation.set(pitch - 0.02 + l * 0.3, GERBONG.rot + Math.PI + yaw, u * 0.4);
    },
  };
  el('turun').onclick = () => kereta.turun();
  el('putar').onclick = jeda;
  el('mundur').onclick = () => ke(Math.max(0, bab - 1));
  el('maju').onclick = () => ke(Math.min(FILM_BAB.length - 1, bab + 1));
  el('penuh').onclick = () => penuh(!$('film').classList.contains('penuh'));
  $('btn-naik').onclick = () => kereta.naik();
  el('suara').onclick = () => {
    $('btn-suara').click();
    el('suara').textContent = suaraNyala() ? 'Suara: nyala' : 'Suara: mati';
    suaraNyala() && berputar ? ucap() : diam();
  };
  let w = $('gl');
  w.addEventListener('pointerdown', (e) => {
    main.mode === 'kereta' && (w.setPointerCapture(e.pointerId), (seret = { id: e.pointerId, x: e.clientX, y: e.clientY }));
  });
  w.addEventListener('pointermove', (e) => {
    if (main.mode === 'kereta' && seret?.id === e.pointerId) {
      let n = e.pointerType === 'touch' ? 0.005 : 0.0035;
      yaw = THREE.MathUtils.clamp(yaw + (e.clientX - seret.x) * n, -Math.PI, Math.PI);
      pitch = THREE.MathUtils.clamp(pitch + (e.clientY - seret.y) * n, -0.6, 0.6);
      seret.x = e.clientX;
      seret.y = e.clientY;
    }
  });
  for (let e of ['pointerup', 'pointercancel'])
    w.addEventListener(e, () => {
      seret = null;
    });
  addEventListener('keydown', (e) => {
    if (main.mode !== 'kereta') return;
    e.code === 'Escape'
      ? kereta.turun()
      : e.code === 'Space' && e.target.tagName !== 'BUTTON'
        ? (e.preventDefault(), jeda())
        : e.code === 'ArrowRight'
          ? ke(Math.min(FILM_BAB.length - 1, bab + 1))
          : e.code === 'ArrowLeft' && ke(Math.max(0, bab - 1));
  });
  window.speechSynthesis?.getVoices();
}

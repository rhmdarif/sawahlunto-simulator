import * as THREE from 'three';

let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function tex(size, meter, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / meter, 1 / meter);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const noise = (g, s, n, a, r = 2, tones = ['0,0,0', '255,255,255']) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(${tones[(rnd() * tones.length) | 0]},${rnd() * a})`;
    g.fillRect(rnd() * s, rnd() * s, 1 + rnd() * r, 1 + rnd() * r);
  }
};
const fill = (g, s, c) => { g.fillStyle = c; g.fillRect(0, 0, s, s); };

const plaster = tex(512, 5, (g, s) => {
  fill(g, s, '#f4f1ea');
  for (let i = 0; i < 60; i++) {
    const x = rnd() * s, y = rnd() * s, r = 20 + rnd() * 70;
    const k = g.createRadialGradient(x, y, 0, x, y, r);
    k.addColorStop(0, `rgba(120,108,88,${rnd() * 0.09})`); k.addColorStop(1, 'rgba(120,108,88,0)');
    g.fillStyle = k; g.fillRect(0, 0, s, s);
  }
  noise(g, s, 5000, 0.05);
});
const tiles = tex(256, 2, (g, s) => {
  fill(g, s, '#b9b2ac');
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const v = 175 + rnd() * 70;
    g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(c * 32 + 1, r * 32, 30, 32);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(c * 32, r * 32 + 28, 32, 4);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(c * 32 + 25, r * 32, 6, 32);
  }
  noise(g, s, 1500, 0.12);
});
const zinc = tex(256, 2, (g, s) => {
  for (let x = 0; x < s; x++) {
    const v = 190 + 50 * Math.sin((x / s) * Math.PI * 2 * 14);
    g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, s);
  }
  noise(g, s, 2500, 0.18, 6);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 0, s, 2);
});
const paving = tex(512, 2.2, (g, s) => {
  fill(g, s, '#746e65');
  for (let r = 0; r < 16; r++) for (let c = 0; c < 9; c++) {
    const v = rnd() * 34, w = s / 8;
    g.fillStyle = `rgb(${132 + v},${125 + v},${114 + v})`;
    g.fillRect(c * w - (r % 2 ? w / 2 : 0) + 2, r * 32 + 2, w - 4, 28);
  }
  noise(g, s, 6000, 0.1);
});
const road = tex(1024, 14, (g, s) => { // aspal kelabu bertambal dan beretak halus
  fill(g, s, '#85847f'); noise(g, s, 42000, 0.075, 1);
  for (let i = 0; i < 26; i++) { const x = rnd() * s, y = rnd() * s, r = 40 + rnd() * 110, k = g.createRadialGradient(x, y, 0, x, y, r), v = rnd() > 0.5 ? '205,200,188' : '60,60,60'; k.addColorStop(0, `rgba(${v},${0.02 + rnd() * 0.04})`); k.addColorStop(1, `rgba(${v},0)`); g.fillStyle = k; g.fillRect(0, 0, s, s); }
  for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(62,62,62,${rnd() * 0})`; g.fillRect(80 + rnd() * (s - 260), 80 + rnd() * (s - 260), 50 + rnd() * 100, 40 + rnd() * 90); }
  g.lineWidth = 1.6; for (let i = 0; i < 11; i++) { g.strokeStyle = `rgba(35,35,35,${0.03 + rnd() * 0.05})`; let x = 60 + rnd() * (s - 120), y = 60 + rnd() * (s - 120); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += rnd() * 26 - 13; y += rnd() * 26 - 8; g.lineTo(x, y); } g.stroke(); }
});
const trotoarT = tex(256, 1.6, (g, s) => { // paving kelabu tua
  fill(g, s, '#5e5d5a');
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const v = rnd() * 30; g.fillStyle = `rgb(${118 + v},${116 + v},${111 + v})`; g.fillRect(c * 32 + 1, r * 32 + 1, 30, 30); }
  noise(g, s, 2500, 0.12);
});
const karat = tex(512, 5, (g, s) => { // seng bergelombang berkarat
  for (let x = 0; x < s; x++) { const v = 196 + 42 * Math.sin((x / s) * Math.PI * 2 * 34); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, s); }
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${['120,58,30', '70,40,30', '225,190,160', '150,80,45'][(rnd() * 4) | 0]},${rnd() * 0.34})`; g.fillRect(rnd() * s, rnd() * s, 12 + rnd() * 80, 30 + rnd() * 190); }
  for (let y = 0; y < s; y += 170) { g.fillStyle = 'rgba(0,0,0,.32)'; g.fillRect(0, y, s, 3); }
  noise(g, s, 5000, 0.16, 5);
});
const tuaT = tex(512, 6, (g, s) => { // tembok penahan berlumut
  fill(g, s, '#cfc8b8');
  for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(${['48,46,38', '70,84,44', '95,84,66'][(rnd() * 3) | 0]},${rnd() * 0.2})`; const y = rnd() * s * 0.5; g.fillRect(rnd() * s, y, 6 + rnd() * 34, rnd() * s * 0.6); }
  noise(g, s, 9000, 0.14, 4);
});
const muralT = tex(1024, 14, (g, s) => { // pola karangan sendiri, bukan salinan mural yang ada
  const w = ['#e8b63a', '#23211f', '#f1ede0', '#3f7ea6', '#c8552f', '#5d8a4c'];
  for (let i = 0; i < 4; i++) { const x = i * 256; g.fillStyle = w[(i * 2 + 2) % 6]; g.fillRect(x, 0, 256, s);
    for (let k = 0; k < 9; k++) { g.fillStyle = w[(i + k) % 6]; g.beginPath(); if (i % 2) { g.moveTo(x, k * 128 - 60); g.lineTo(x + 128, k * 128); g.lineTo(x + 256, k * 128 - 60); g.lineTo(x + 256, k * 128 - 4); g.lineTo(x + 128, k * 128 + 56); g.lineTo(x, k * 128 - 4); } else g.arc(x + 128, k * 128 + 40, 52 - (k % 3) * 12, 0, 7); g.fill(); } }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(60,54,44,${rnd() * 0.16})`; g.fillRect(rnd() * s, 0, 3 + rnd() * 22, s); }
});
const grassT = tex(512, 9, (g, s) => {
  fill(g, s, '#708450');
  noise(g, s, 17000, 0.24, 4, ['34,62,18', '150,165,80', '82,106,38', '132,112,70']);
});
const gravelT = tex(256, 3, (g, s) => { fill(g, s, '#a39a8c'); noise(g, s, 6000, 0.35, 5, ['50,45,40', '200,190,175']); });
const stone = tex(256, 3, (g, s) => {
  fill(g, s, '#5d574f');
  for (let i = 0; i < 90; i++) {
    const v = rnd() * 50;
    g.fillStyle = `rgb(${105 + v},${98 + v},${88 + v})`;
    g.beginPath(); g.ellipse(rnd() * s, rnd() * s, 10 + rnd() * 14, 8 + rnd() * 10, rnd() * 3, 0, 7); g.fill();
  }
  noise(g, s, 2000, 0.15);
});
const concreteT = tex(512, 9, (g, s) => {
  fill(g, s, '#d5cfc2');
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(70,62,52,${rnd() * 0.12})`; g.fillRect(rnd() * s, 0, 2 + rnd() * 16, s * (0.3 + rnd() * 0.7));
  }
  for (let y = 0; y < s; y += 64) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, y, s, 2); }
  noise(g, s, 5000, 0.08);
});
const floorT = tex(512, 2.4, (g, s) => {
  fill(g, s, '#6d6961');
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const v = rnd() * 22;
    g.fillStyle = `rgb(${160 + v},${156 + v},${147 + v})`; g.fillRect(c * 64 + 1, r * 64 + 1, 62, 62);
  }
  noise(g, s, 5000, 0.1);
});
const leafT = tex(256, 1, (g, s) => {
  fill(g, s, '#7a8f58');
  noise(g, s, 2600, 0.4, 9, ['30,55,20', '170,190,100', '70,100,40']);
});

const gravelHalus = tex(512, 8, (g, s) => { fill(g, s, '#b5aa98'); noise(g, s, 12000, 0.14, 3, ['70,60,50', '215,205,190']); });
const bataT = tex(128, 0.8, (g, s) => { // kisi roster bata
  fill(g, s, '#e0a080');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.fillStyle = '#3a211a'; g.fillRect(c * 32 + (r % 2 ? 16 : 0) + 5, r * 32 + 6, 20, 19); }
});
const L = (color, map, extra = {}) => new THREE.MeshLambertMaterial({ color, ...(map && { map }), ...extra });
export const bahan = L; // untuk warna yang hanya dipakai di satu bangunan
const double = { side: THREE.DoubleSide };

export const M = {
  white: L('#f6f2e8', plaster), cream: L('#efe2ba', plaster), grey: L('#b9b4aa', plaster),
  yellow: L('#e9c98a', plaster), rose: L('#a9524b', plaster), brickWhite: L('#fffdf6', plaster),
  plinth: L('#45423e'), black: L('#3a3836'), maroon: L('#703a33'), blue: L('#4f8fc0'),
  roofRed: L('#a8523f', tiles, double), roofBrown: L('#6d4637', tiles, double),
  roofZinc: L('#a35649', zinc, double), domeRed: L('#a03c33', tiles),
  glass: L('#465257'), wood: L('#6b4a32'), woodDark: L('#3c2a1f'),
  kuning: L('#d9a514'), kubahPutih: L('#e4e4df'), biruTua: L('#2f62a0'), biruMuda: L('#6fa9d6'), airKolam: L('#7fb7cf'), roofGonjong: L('#a8323a', zinc, double), gonjongTua: L('#94503f', zinc, double), ubin: L('#fff8e6', floorT), tanahPadat: L('#d8cbb4', gravelHalus), marka: L('#efece2'), terpal: L('#2f8fd0', null, double), terpalTua: L('#2a57a8', null, double), jingga: L('#c8732f'), baja: L('#a3a8ab'), kabel: new THREE.MeshBasicMaterial({ color: '#2c2c2e' }), bata: L('#9c5a3c', bataT), hijauPudar: L('#7fc4a0', plaster), tosca: L('#5fae93', plaster), pasir: L('#ecdcae', plaster), concrete: L('#e2dccd', concreteT), stone: L('#ffffff', stone), rust: L('#6b3f2b'),
  iron: new THREE.MeshPhongMaterial({ color: '#434345', shininess: 40, specular: '#666666' }),
  nickel: new THREE.MeshPhongMaterial({ color: '#8d8c88', shininess: 70, specular: '#bbbbbb' }),
  red: L('#b32a22'), railCar: L('#7fa3b8'), brass: new THREE.MeshPhongMaterial({ color: '#b58a3c', shininess: 60 }),
  paving: L('#ffffff', paving), road: L('#ffffff', road), grass: L('#ffffff', grassT),
  air: new THREE.MeshPhongMaterial({ color: '#69714e', shininess: 90, specular: '#99906a' }), gravel: L('#ffffff', gravelT), floor: L('#ffffff', floorT),
  trotoar: L('#ffffff', trotoarT), roofKarat: L('#a87462', karat, double), roofAbu: L('#b9bcbc', karat, double), roofMerah: L('#b8493c', zinc, double), roofHitam: L('#4a4645', tiles, double),
  tembokTua: L('#ffffff', tuaT), mural: L('#ffffff', muralT), batuHitam: L('#6d6c69', trotoarT), ungu: L('#b9a3d0', plaster), lila: L('#c3c4e2', plaster), dadu: L('#dc8a92', plaster), biruPucat: L('#a9cbd8', plaster), hijauDaun: L('#5f9d58', plaster),
  semen: L('#cfc9bb', gravelHalus), lapangan: L('#c6d39a', grassT), debu: L('#6d6a63', gravelHalus), semakJingga: L('#c0623a', leafT), ubinMerah: L('#c25245'), ubinBiru: L('#3f74b0'), ubinKuning: L('#d3ce52'), ubinHijau: L('#5f9a55'), perunggu: L('#6f6148'),
  leaf: L('#a3b57c', leafT), leafDark: L('#88a06c', leafT), forest: L('#64804a'), palm: L('#7d9c4a', leafT, double), trunk: L('#6f5b46'),
  hill: L('#8c9c6c', grassT), lamp: new THREE.MeshBasicMaterial({ color: '#fff2cf' }),
  rice: L('#f3efe2'), fish: L('#b08a5a'), veg: L('#4e7d36'), cake: L('#8a5a34'), pot: L('#7c4a30'),
};
// Lapisan tanah nyaris sebidang; polygonOffset mencegah kedip di kejauhan.
['lapangan', 'debu', 'semen', 'paving', 'tanahPadat', 'trotoar', 'road', 'gravel', 'ubin', 'marka', 'ubinMerah', 'ubinBiru', 'ubinKuning', 'ubinHijau'].forEach((k, i) => Object.assign(M[k], { polygonOffset: true, polygonOffsetFactor: -1 - i, polygonOffsetUnits: -2 - i * 2 }));
for (const k of ['kabel', 'semen', 'lapangan', 'debu', 'trotoar', 'ubinMerah', 'ubinBiru', 'ubinKuning', 'ubinHijau', 'paving', 'tanahPadat', 'marka', 'road', 'grass', 'air', 'gravel', 'ubin', 'floor', 'hill']) M[k].userData.noCast = true;

// Bidang bertulisan. `draw` opsional untuk papan yang lebih rumit.
export function sign(text, { bg = '#f6f2e8', fg = '#2b2927', w = 4, h = 0.8, font = 700, draw } = {}) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = Math.round((1024 * h) / w);
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (draw) draw(g, c.width, c.height);
  else {
    const lines = text.split('\n');
    let px = (c.height / lines.length) * 0.72;
    const set = () => { g.font = `${font} ${px}px "Zilla Slab", serif`; };
    set();
    while (Math.max(...lines.map((l) => g.measureText(l).width)) > c.width * 0.92) { px *= 0.94; set(); }
    lines.forEach((l, i) => g.fillText(l, c.width / 2, (c.height * (i + 0.53)) / lines.length));
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t }));
}

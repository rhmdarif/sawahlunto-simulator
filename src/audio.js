// Semua suara dibuat dengan Web Audio, tanpa berkas rekaman.
let ctx, master, river, noiseBuf, nyala = true, burung = 3;

function noise(freq, q, type = 'bandpass') {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
  s.connect(f).connect(g).connect(master); s.start(0, Math.random() * 2);
  return g;
}

export function mulaiSuara() {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = nyala ? 0.7 : 0; master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  river = noise(700, 0.4);
  noise(260, 0.3, 'lowpass').gain.value = 0.035;
}

export const suaraNyala = () => nyala;
export function setSuara(on) {
  nyala = on;
  if (ctx) master.gain.setTargetAtTime(on ? 0.7 : 0, ctx.currentTime, 0.05);
}

function nada(f0, f1, t, dur, vol, type = 'sine') {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
}

// Mesin motor dan rantai sepeda. jenis null = berjalan kaki atau berhenti di panel.
let mesin, rantai = 0;
export function bunyiKendaraan(jenis, laju, gas, dt) {
  if (!ctx) return;
  if (!mesin) {
    if (jenis !== 'motor') { mesin = null; } else {
      const f = ctx.createBiquadFilter(), g = ctx.createGain(), o = ctx.createOscillator(), o2 = ctx.createOscillator();
      f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0; o.type = 'sawtooth'; o2.type = 'square'; o2.detune.value = -1190;
      o.connect(f); o2.connect(f); f.connect(g).connect(master); o.start(); o2.start(); mesin = { f, g, o, o2 };
    }
  }
  if (mesin) {
    const hidup = jenis === 'motor', putaran = 46 + laju * 7.5 - (laju > 6 ? 26 : 0) - (laju > 11 ? 24 : 0) + (gas ? 9 : 0), t = ctx.currentTime; // turun saat ganti gigi
    mesin.g.gain.setTargetAtTime(hidup ? (gas ? 0.075 : 0.042) : 0, t, 0.12); mesin.f.frequency.setTargetAtTime(gas ? 620 : 360, t, 0.15);
    mesin.o.frequency.setTargetAtTime(putaran, t, 0.09); mesin.o2.frequency.setTargetAtTime(putaran, t, 0.09);
  }
  if (jenis === 'sepeda' && laju > 0.8 && !gas && (rantai += dt * laju * 2.6) > 1) { rantai = 0; nada(2600, 1900, ctx.currentTime, 0.018, 0.018, 'square'); }
}

// Deru kendaraan terdekat (jarak dalam meter) dan klakson.
let deru;
export function bunyiLalu(jarak, laju) {
  if (!ctx) return;
  deru ??= noise(190, 0.7);
  deru.gain.setTargetAtTime(0.22 * Math.max(0, 1 - jarak / 45) ** 2 * (0.35 + Math.min(1, laju / 9) * 0.65), ctx.currentTime, 0.15);
}
export function klakson(jarak, motor) {
  if (!ctx) return;
  const v = 0.07 * Math.max(0, 1 - jarak / 50), t = ctx.currentTime; if (v < 0.003) return;
  for (const f of motor ? [620] : [415, 520]) for (const k of [0, 0.2]) nada(f, f * 0.99, t + k, 0.13, v, 'square');
}

export function suasana(dt, jarakAir, dalam) {
  if (!ctx) return;
  const jarak = Math.max(0, jarakAir - 5);
  river.gain.setTargetAtTime((dalam ? 0.2 : 1) * 0.16 / (1 + (jarak / 9) ** 2), ctx.currentTime, 0.3);
  if ((burung -= dt) < 0) {
    burung = 2.5 + Math.random() * 6;
    const f = 2300 + Math.random() * 1600, t = ctx.currentTime;
    for (let i = 0; i < 2 + Math.random() * 3; i++) nada(f, f * (0.8 + Math.random() * 0.5), t + i * 0.16, 0.12, dalam ? 0.006 : 0.025);
  }
}

export function langkah(dalam) {
  if (!ctx || !nyala) return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
  s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = dalam ? 900 : 520;
  g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (dalam ? 0.2 : 0.11));
  s.connect(f).connect(g).connect(master); s.start(t, Math.random() * 2, 0.25);
}

export function sirene() {
  if (!ctx || !nyala) return;
  const t = ctx.currentTime;
  for (const k of [1, 1.5]) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(140 * k, t); o.frequency.linearRampToValueAtTime(420 * k, t + 2); o.frequency.setValueAtTime(420 * k, t + 4); o.frequency.linearRampToValueAtTime(130 * k, t + 7);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.045, t + 1.5); g.gain.setValueAtTime(0.045, t + 4.5); g.gain.linearRampToValueAtTime(0, t + 7);
    o.connect(g).connect(master); o.start(t); o.stop(t + 7.1);
  }
}

// Peluit tiga nada lokomotif, `tunda` detik dari sekarang, dan desis uap sekali embus.
export function peluitKereta(tunda = 0) {
  if (!ctx || !nyala) return;
  for (const [f, v] of [[466, 0.05], [587, 0.045], [698, 0.04]]) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + tunda;
    o.type = 'triangle'; o.frequency.setValueAtTime(f * 0.94, t); o.frequency.linearRampToValueAtTime(f, t + 0.15);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.12); g.gain.setValueAtTime(v, t + 0.9); g.gain.linearRampToValueAtTime(0, t + 1.35);
    o.connect(g).connect(master); o.start(t); o.stop(t + 1.4);
  }
}
export function desisUap() {
  if (!ctx || !nyala) return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
  s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = 0.6;
  g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  s.connect(f).connect(g).connect(master); s.start(t, Math.random() * 2, 0.24);
}

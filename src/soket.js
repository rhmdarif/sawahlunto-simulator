// Sambungan ke server sendiri (server/index.mjs), dengan bentuk yang sama seperti kemampuan `room` artifact: peers, onPeers, onConnection, presence.
export function buatSoket(alamat, { saatGagal }) {
  const orang = new Map(), dengarOrang = [], dengarSambung = [];
  let ws = null, aku = null, nama = null, posisi = null, tunda = 500, pernah = false, jeda = null, ukur = 0;
  const satu = (peer, n, p) => ({ peer, nama: n, by: null, isMe: false, sameTab: false, kind: 'viewer', presence: p || {} });
  const kabari = (joined, updated, left) => { if (joined.length || updated.length || left.length) for (const f of dengarOrang) f({ joined, updated, left }); };
  const kirim = (d) => ws?.readyState === 1 && ws.send(JSON.stringify(d));
  function sambung() {
    ws = new WebSocket(alamat);
    ws.onopen = () => { pernah = true; tunda = 500; if (nama !== null) kirim({ j: 'nama', nama }); if (posisi) kirim({ j: 'p', p: posisi }); ukurJeda(); ukur = setInterval(ukurJeda, 3000); };
    ws.onmessage = ({ data }) => {
      const d = JSON.parse(data), masuk = [], ubah = [], keluar = [];
      if (d.j === 'ukur') { const r = performance.now() - d.w; jeda = jeda === null ? r : jeda * 0.7 + r * 0.3; return; }
      if (d.j === 'halo') { aku = d.id; for (const f of dengarSambung) f(true); }
      for (const k of d.keluar || []) if (orang.has(k)) { keluar.push(orang.get(k)); orang.delete(k); }
      for (const [k, n, p] of d.orang || []) if (k !== aku) { const ada = orang.has(k), o = satu(k, n, p); orang.set(k, o); (ada ? ubah : masuk).push(o); }
      for (const [k, p] of d.gerak || []) if (k !== aku && orang.has(k)) { const o = satu(k, orang.get(k).nama, p); orang.set(k, o); ubah.push(o); }
      kabari(masuk, ubah, keluar);
    };
    ws.onclose = () => {
      clearInterval(ukur); jeda = null; const semua = [...orang.values()]; orang.clear(); kabari([], [], semua);
      if (!pernah && (tunda *= 2) > 4000) return saatGagal(); // memang tidak ada server di alamat ini
      for (const f of dengarSambung) f(false); setTimeout(sambung, tunda * (0.7 + Math.random() * 0.6)); if (pernah) tunda = Math.min(15000, tunda * 1.7);
    };
  }
  const ukurJeda = () => kirim({ j: 'ukur', w: performance.now() });
  sambung();
  return {
    soket: true, jeda: () => jeda, peers: () => [...orang.values()], onPeers: (f) => dengarOrang.push(f), onConnection: (f) => dengarSambung.push(f),
    presence: async (p) => { posisi = p; kirim({ j: 'p', p }); }, namai: (n) => { nama = n; kirim({ j: 'nama', nama: n }); },
  };
}

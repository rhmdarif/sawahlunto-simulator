// Letak bangunan utama menurut OpenStreetMap. Meter; x ke timur, z ke selatan, (0,0) = 0.6817 LS 100.7777 BT.
// rot: arah hadap muka bangunan. sx/sz: penyesuaian model ke ukuran tapak aslinya.
export const TEMPAT = {
  kantor: { x: -21, z: -247, rot: -0.412, sx: 1.33, sz: 1.25, nama: 'Halaman kantor pusat tambang', r: 48 },
  gluckauf: { x: -80.4, z: -56.7, rot: 2.805, nama: 'Gedung Pusat Kebudayaan (Glück Auf)', r: 34 },
  gereja: { x: 0.6, z: -13, rot: -2.985, sx: 1.2, sz: 0.78, nama: 'Gereja Santa Barbara', r: 17 },
  koperasi: { x: -24.3, z: -14.7, rot: -2.817, sx: 1.05, sz: 1.2, nama: 'Koperasi Ombilin', r: 20 },
  stasiun: { x: -85.5, z: 141.2, rot: -1.264, nama: 'Stasiun Sawahlunto', r: 42 },
  silo: { x: -231, z: -194.2, rot: 0, nama: 'Kompleks silo', r: 55 },
  masjid: { x: 4.7, z: 477, rot: 1.27, nama: 'Masjid Agung Nurul Islam', r: 48 },
  soero: { x: 198.7, z: -258, rot: 0.376, sx: 0.72, sz: 0.8, nama: 'Lubang Tambang Mbah Soero', r: 30 },
  infobox: { x: 169.3, z: -251.3, rot: 0.4, sx: 1.12, sz: 2, nama: 'Galeri Info Box', r: 16 },
  ransoem: { x: 369.3, z: -328.3, rot: 0.717, sx: 1.17, sz: 1.3, nama: 'Museum Goedang Ransoem', r: 75 },
  tungku: { x: 389.2, z: -310.8, rot: -0.802, sx: 0.97, sz: 1.1 },
  gerbang: { x: 346, z: -322, rot: -2.425, sx: 0.7, sz: 0.8 },
};

// Titik lokal sebuah bangunan ke koordinat kota.
export function dari(nama, lx, lz, putar = 0) {
  const t = TEMPAT[nama], a = lx * (t.sx || 1), b = lz * (t.sz || 1), c = Math.cos(t.rot), s = Math.sin(t.rot);
  return { x: t.x + a * c + b * s, z: t.z - a * s + b * c, rot: t.rot + putar };
}
// Kebalikannya, dipakai untuk tahu apakah pemain ada di dalam museum.
export function lokal(nama, x, z) {
  const t = TEMPAT[nama], c = Math.cos(t.rot), s = Math.sin(t.rot), dx = x - t.x, dz = z - t.z;
  return [(dx * c - dz * s) / (t.sx || 1), (dx * s + dz * c) / (t.sz || 1)];
}

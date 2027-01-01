"""Mengubah data OpenStreetMap + ketinggian menjadi src/peta-data.js.
Satuan meter, pusat (0,0) = 0.6817 LS 100.7777 BT, x ke timur, z ke selatan.
Data peta (c) kontributor OpenStreetMap, ODbL. Ketinggian: AWS Terrain Tiles.
AWAS: src/peta-data.js sekarang memuat suntingan yang belum ada di skrip ini (lihat README). Menjalankannya menimpa suntingan itu.
Jalankan: python peta/olah.py   (perlu Pillow dan numpy)"""
import json, math, os, random
from functools import lru_cache
import numpy as np
from PIL import Image

os.chdir(os.path.dirname(os.path.abspath(__file__)))
random.seed(5)
D = json.load(open('osm.json', encoding='utf-8'))['elements']
P = lambda e: [((p['lon'] - 100.7777) * 111313, -(p['lat'] + 0.6817) * 110574) for p in e['geometry']]
X0, X1, Z0, Z1 = -400, 500, -460, 590
LEBAR = {'secondary': 8, 'primary': 8, 'tertiary': 7, 'residential': 5.5, 'unclassified': 5, 'service': 4, 'living_street': 3, 'track': 3, 'pedestrian': 4}
# Digantikan model khusus di world.js. 625862153 = batas lahan hotel, bukan bangunan. 1472454707 = jalan yang salah tanda.
KHUSUS = {625692660, 625694391, 625694397, 625694426, 625694387, 625690256, 625690257, 625690258, 625690259, 625690260,
          625692656, 625862096, 625705672, 625705677, 625862153, 1472454707}
MUSEUM = {625705673, 625705674, 625705675, 625705676, 625705678, 625705679}
NAMA = {625705656: 'MUSEUM TAMBANG BATUBARA OMBILIN', 625705622: 'PEGADAIAN', 625705606: 'RUMAH PEK SIN KEK', 1124463747: 'MUSEUM TARI',
        625705660: 'MUSEUM ALAT MUSIK', 1124460831: 'MUSEUM LUKISAN DAN ETNO KAYU', 626066997: 'DEPO LOKOMOTIF'}
# Jembatan jalan dan rel yang berdampingan antara stasiun dan silo: menjadi lantai kedua di atas Jl. Soekarno Hatta dan sungai.
DEK = {1451347215: 4.6, 625694390: 3.6}
# Jembatan jalan dan jembatan rel di atas Batang Lunto dekat masjid: dek datar, digambar di src/ruas.js.
LUNTO = {625692657, 1566902276}
# Bangunan di tepi ruas masjid-stasiun yang bentuknya dicocokkan dengan Street View. 5 rumah/kios satu lantai, 6 pasar bertingkat,
# 7 atap gonjong, 8 los pasar, 10 ruko krem berlengkung, 11 rumah makan di atas tiang.
RUAS = {625705663: 6, 625705664: 7, 625705666: 7, 625705669: 8, 625705670: 8, 625705667: 8, 625705665: 8, 625705629: 10, 625705620: 11, 625795473: 12,
        626067015: 0, 653494043: 0, 653494044: 0}
# 13 ruko gonjong di tepi sungai, 14 barak Tanah Lapang, 15 barak Tangsi Baru beratap lubang angin, 16 tribun lapangan,
# 17 musala beratap hitam, 18 kantor putih dua lantai berdaun jendela cokelat.
RUAS |= {625694419: 13, 625694415: 13, 625690243: 16, 625789869: 17, 1124460831: 18, 625862098: 15}
# Rupa tepi jalan: 1 ruas masjid-stasiun, 2 kanstin hitam putih dan trotoar, 3 jalan lereng tanpa trotoar, 4 Jl. Abdurrahman Hakim
# (kanstin warna-warni), 5 Jl. A. Yani (paving parkir rata dengan aspal).
GAYA = {625692658: 1, 625690218: 1, 625690214: 5, 625690222: 4, 625690250: 4,
        **{i: 2 for i in (625690213, 625690215, 625690216, 818440896, 625690221, 817549238, 625692670, 812969053, 680467504, 625690220, 625690226,
                          625690225, 625690224, 818440894, 822418810, 625690212, 625690246, 625690240, 822440597, 822440598)}}
SEMPIT = {680467504: 5}  # jalan turun di samping rel; menurut citra tidak selebar jalan utama
r1 = lambda v: round(v, 1)

def obb(p):
    best = None
    for i in range(len(p) - 1):
        a = math.atan2(p[i+1][1] - p[i][1], p[i+1][0] - p[i][0]); c, s = math.cos(a), math.sin(a)
        u = [x*c + z*s for x, z in p]; v = [-x*s + z*c for x, z in p]
        w, h = max(u) - min(u), max(v) - min(v)
        if best is None or w*h < best[0]:
            U, V = (max(u) + min(u)) / 2, (max(v) + min(v)) / 2
            best = (w*h, U*c - V*s, U*s + V*c, w, h, a)
    return best
luas = lambda p: sum(p[i][0]*p[i-1][1] - p[i-1][0]*p[i][1] for i in range(len(p))) / 2
def jarak(px, pz, a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]; l = dx*dx + dz*dz or 1e-9
    t = max(0, min(1, ((px - a[0])*dx + (pz - a[1])*dz) / l))
    return math.hypot(px - a[0] - t*dx, pz - a[1] - t*dz)

def di_dalam(x, z, p):
    return sum((a[1] > z) != (b[1] > z) and x < (b[0]-a[0])*(z-a[1])/(b[1]-a[1]) + a[0] for a, b in zip(p, p[1:])) % 2 == 1

def potong(pts):  # pertahankan ruas yang menyentuh wilayah
    out, cur = [], []
    for a, b in zip(pts, pts[1:]):
        if max(a[0], b[0]) > X0 and min(a[0], b[0]) < X1 and max(a[1], b[1]) > Z0 and min(a[1], b[1]) < Z1:
            cur = cur or [a]; cur.append(b)
        elif cur: out.append(cur); cur = []
    return out + ([cur] if cur else [])

# Jl. Masjid Agung-stasiun: jarak tegak lurus dari sumbu jalan (timur positif) dan z di sumbu itu.
SUMBU = [(45, 481), (29.5, 431.1), (18.4, 394.6), (9.5, 367.3), (-15.2, 277.7), (-38.6, 193.6), (-66, 114.8)]
def posisiRuas(x, z):
    best = (1e9, 0, 0)
    for a, b in zip(SUMBU, SUMBU[1:]):
        dx, dz = b[0]-a[0], b[1]-a[1]; l = dx*dx + dz*dz; t = max(0, min(1, ((x-a[0])*dx + (z-a[1])*dz) / l))
        d = math.hypot(x-a[0]-t*dx, z-a[1]-t*dz)
        if d < best[0]: best = (d, math.copysign(d, (x-a[0])*-dz + (z-a[1])*dx), a[1] + dz*t)
    return best[1:]
jalan, sungai, rel, bangunan, semua, dek = [], [], [], [], [], []
for e in D:
    if e['type'] != 'way' or 'geometry' not in e: continue
    t, p = e.get('tags', {}), P(e)
    if e['id'] in LUNTO: continue
    if e['id'] in DEK: dek.append([DEK[e['id']], 'railway' in t, p])
    elif 'highway' in t:
        if e['id'] == 625692658: p[0] = (18.4, 394.6)  # ujung utara jembatan Batang Lunto menurut citra
        g = GAYA.get(e['id'], 3)
        for q in potong(p): jalan.append([6.4 if g == 1 else SEMPIT.get(e['id'], LEBAR.get(t['highway'], 1.8)), q, g, e['id']])
    elif 'waterway' in t: sungai += potong(p)
    elif 'railway' in t: rel += potong(p)
    elif 'building' in t:
        cx, cz = sum(x for x, _ in p) / len(p), sum(z for _, z in p) / len(p)
        if not (X0 < cx < X1 and Z0 < cz < Z1): continue
        semua.append(p)
        if e['id'] in KHUSUS: continue
        q = p[:-1] if p[0] == p[-1] else p[:]
        if luas(q + q[:1]) < 0: q.reverse()
        A, ox, oz, w, h, a = obb(q + q[:1]); ls = abs(luas(q + q[:1]))
        if ls < 12: continue
        jenis = 3 if e['id'] in MUSEUM else 2 if t.get('name') == 'Sizing Plant' else 1 if (-90 < cx < 75 and -5 < cz < 420 and ls < 1200) else 0
        if e['id'] == 625694388: jenis = 9  # kantor stasiun, dibuat di src/kawasan.js
        o, zz = posisiRuas(cx, cz)
        if 425 < zz < 465 and 0 < o < 20:  # tapak OSM di sini menjorok ke aspal; digeser ke tepi jalan
            for k, (x, z) in enumerate(q):
                g = 6.3 - posisiRuas(x, z)[0]
                if g > 0: q[k] = (x + g*0.955, z - g*0.297)
        if 225 < zz < 425 and -72 < o < -10 and jenis == 1: jenis = 5
        if jenis == 0 and 38 < cx < 215 and -212 < cz < -60 and ls < 1500: jenis = 14
        if jenis == 0 and 140 < cx < 335 and -345 < cz < -212: jenis = 15
        jenis = RUAS.get(e['id'], jenis)
        b = [jenis, [v for x, z in q for v in (r1(x), r1(z))], [r1(ox), r1(oz), r1(w), r1(h), round(a, 3)] if ls / A > 0.78 or jenis in (5, 13, 16, 17, 18) else 0]
        if e['id'] in NAMA: b.append([NAMA[e['id']], q])
        bangunan.append(b)

segs = [(a, b, w) for w, q, *_ in jalan + [[w, q] for w, _, q in dek] for a, b in zip(q, q[1:])]
for b in bangunan:  # papan nama di sisi yang paling dekat jalan
    if len(b) > 3:
        nama, q = b[3]; best = None
        for i in range(len(q)):
            a, c = q[i], q[(i+1) % len(q)]; l = math.hypot(c[0]-a[0], c[1]-a[1])
            if l < 5: continue
            m = ((a[0]+c[0])/2, (a[1]+c[1])/2); n = ((c[1]-a[1])/l, -(c[0]-a[0])/l)
            if di_dalam(m[0] + n[0]*0.5, m[1] + n[1]*0.5, q + q[:1]): n = (-n[0], -n[1])
            d = min(jarak(m[0] + n[0]*3, m[1] + n[1]*3, s0, s1) for s0, s1, w in segs if w > 2)
            if best is None or d < best[0]: best = (d, m, n, l)
        _, m, n, l = best
        b[3] = [nama, r1(m[0]), r1(m[1]), round(math.atan2(n[0], n[1]), 3), r1(min(l * 0.8, 8))]

# Ketinggian asli, dihaluskan karena data satelit ikut merekam atap dan pohon.
# Lalu diratakan setempat: tepi sungai (selalu turun ke hilir), rel, dan halaman bangunan utama.
A0 = np.zeros((512, 512))
for i, tx in enumerate((12777, 12778)):
    for j, ty in enumerate((8222, 8223)):
        q = np.asarray(Image.open(f't_{tx}_{ty}.png').convert('RGB'), dtype=float)
        A0[j*256:j*256+256, i*256:i*256+256] = q[..., 0]*256 + q[..., 1] + q[..., 2]/256 - 32768
def halus(a, s):  # s dalam piksel, 1 piksel = 9,5 m
    n = int(s*3) + 1; k = np.exp(-np.arange(-n, n+1)**2 / (2*s*s)); k /= k.sum()
    for ax in (0, 1): a = np.apply_along_axis(lambda v: np.convolve(np.pad(v, n, mode='edge'), k, 'valid'), ax, a)
    return a
def pembaca(a):
    def f(x, z):
        lo, la = 100.7777 + x / 111313, math.radians(-0.6817 - z / 110574)
        u = ((lo + 180) / 360 * 16384 - 12777) * 256 - 0.5; v = ((1 - math.log(math.tan(la) + 1 / math.cos(la)) / math.pi) / 2 * 16384 - 8222) * 256 - 0.5
        u, v = min(max(u, 0), 510.99), min(max(v, 0), 510.99); i, j = int(u), int(v); f, g = u - i, v - j
        return (a[j, i]*(1-f) + a[j, i+1]*f)*(1-g) + (a[j+1, i]*(1-f) + a[j+1, i+1]*f)*g
    return f
NOL = 250  # meter di atas laut untuk y = 0
kasar, kota = pembaca(halus(A0, 0.8)), pembaca(halus(A0, 2.3))

grid = {}
def tandai(x, z): grid.setdefault((int(x // 40), int(z // 40)), []).append((x, z))
def cacah(q, langkah):
    out = []
    for a, b in zip(q, q[1:]):
        n = int(math.hypot(b[0]-a[0], b[1]-a[1]) / langkah) + 1
        out += [(a[0] + (b[0]-a[0])*k/n, a[1] + (b[1]-a[1])*k/n) for k in range(n)]
    return out + [q[-1]]
for p in semua: [tandai(x, z) for x, z in p]
for q in [P(e) for e in D if e['type'] == 'way' and e.get('tags', {}).get('highway', '') in LEBAR] + sungai + rel: [tandai(x, z) for x, z in cacah(q, 8)]
def dekat(x, z):
    i, j = int(x // 40), int(z // 40)
    return min((math.hypot(x-a, z-b) for di in range(-3, 4) for dj in range(-3, 4) for a, b in grid.get((i+di, j+dj), [])), default=130)

def turun(v):  # regresi isotonik: permukaan sungai tidak pernah naik ke arah hilir
    blok = []
    for y in v:
        blok.append([y, 1])
        while len(blok) > 1 and blok[-2][0] < blok[-1][0]:
            b, a = blok.pop(), blok.pop(); blok.append([(a[0]*a[1] + b[0]*b[1]) / (a[1] + b[1]), a[1] + b[1]])
    return [y for y, n in blok for _ in range(n)]
def rata(v, n): return [sum(v[max(0, i-n):i+n+1]) / len(v[max(0, i-n):i+n+1]) for i in range(len(v))]
utama = cacah(sungai[0], 6); prof = turun([kota(*p) for p in utama])
# Di hulu lembahnya sempit dan data satelit membaca lerengnya. Dipatok ke tinggi rel yang sejajar di sebelahnya.
dekatke = lambda x, z: min(range(len(utama)), key=lambda i: math.dist(utama[i], (x, z)))
pi, ph = zip(*[(dekatke(x, z), h) for x, z, h in [(125, 636, 266), (-32, 512, 261.4), (-18, 420, 257.4), (86, 324, 256.6)]])
for i in range(pi[-1]): prof[i] = float(np.interp(i, pi, ph))
for i in range(1, len(prof)): prof[i] = min(prof[i], prof[i-1])
prof = rata(prof, 5)
anak = cacah(sungai[1], 6); muara = min(range(len(utama)), key=lambda i: math.dist(utama[i], anak[-1]))
pa = turun([kota(*p) for p in anak]); pa = rata([max(v, prof[muara]) for v in pa], 5)
n = min(25, len(pa))
for i in range(n): pa[-1-i] = prof[muara] + (pa[-1-i] - prof[muara]) * i / n
titikAir = [(x, z, h) for q, v in ((utama, prof), (anak, pa)) for (x, z), h in zip(q, v)]
# Rel dibuat landai: patokannya papan stasiun (+262 m) dan tinggi jembatan; di antaranya diinterpolasi menurut z.
PROFIL_REL = [(-315, 262), (-200, 261.5), (-150, 262), (170, 262), (265, 261.75), (330, 261.5), (434, 261.5), (455, 261.9), (481, 262.5), (583, 268)]
tinggiRel = lambda z: float(np.interp(z, [a for a, _ in PROFIL_REL], [b for _, b in PROFIL_REL]))
titikRel = [p for q in rel for p in cacah(q, 6)]  # tanpa bentang jembatan (DEK)
REL, AIR = np.array(titikRel), np.array(titikAir, dtype=float)
@lru_cache(None)
def airDekat(x, z): r = np.hypot(AIR[:, 0]-x, AIR[:, 1]-z); i = int(r.argmin()); return float(r[i]), float(AIR[i, 2])
# x, z, jari-jari datar, jari-jari peralihan, tinggi (kosong = persentil ke-30 di sekitarnya)
HALAMAN = [(-20, -252, 38, 62), (-80, -57, 20, 34), (-12, -15, 25, 40), (-85, 136, 27, 60, 262), (11, 488, 38, 58, 262.5), (-231, -194, 27, 80, 261.5), (184, -258, 27, 55), (372, -316, 44, 85), (97, -14, 44, 66)]
tapak = lambda t: t*t*(3 - 2*t)
def bobot(d, a, b): return tapak(max(0, min(1, (b - d) / (b - a))))
def tanah0(x, z, d):
    s = bobot(d, 30, 110); h = kasar(x, z)*(1-s) + kota(x, z)*s
    r = float(np.hypot(REL[:, 0]-x, REL[:, 1]-z).min()); w = bobot(r, 7, 30)
    return h*(1-w) + tinggiRel(z)*w
HAL = [(x, z, a, b, t[0] if t else float(np.percentile([tanah0(x + math.cos(k)*a*0.6, z + math.sin(k)*a*0.6, 0) for k in range(12)], 30))) for x, z, a, b, *t in HALAMAN]
HAL = [(x, z, a, b, max(t, min((math.hypot(x-u, z-v), h) for u, v, h in titikAir)[1] + 0.6)) for x, z, a, b, t in HAL]
# Koridor stasiun-silo, dicocokkan dengan citra Google Maps dan Street View (Feb 2025): jalan atas dan rel datar setinggi
# stasiun, jalan di sampingnya turun ke simpang, dan Jl. Soekarno Hatta lewat di bawah jembatan. Isi: x, z, tinggi.
ATAS = [[(-237, -340, 262), (-213, -267, 262), (-202, -228, 261.5), (-185, -185, 261.5), (-177, -169, 262), (-149, -101, 262)],
        [(-203, -207, 261.5), (-184, -166, 262), (-155, -102, 262)], [(-132, -46, 262), (-120, -11, 262), (-107, 41, 262), (-88, 114, 262), (-64, 168, 262)],
        [(-127, -45, 262), (-110, 2, 262), (-103, 20, 262), (-93, 36, 262), (-86, 57, 262), (-49, 165, 262)]]
BAWAH = [[(-93, 36, 262), (-94, 27, 261.6), (-101, 5, 260.4), (-118, -41, 257), (-120, -48, 256.4), (-119, -55, 255.9), (-114, -67, 255), (-110, -72, 254.6), (-65, -106, 251.8)],
         [(-204, -64, 257.9), (-189, -72, 256.4), (-167, -75, 255.4), (-154, -79, 255.1), (-142, -85, 254.9), (-132, -92, 254.4), (-100, -115, 252.5)]]
def garisTinggi(x, z, daftar):
    best = (1e9, 0)
    for q in daftar:
        for a, b in zip(q, q[1:]):
            dx, dz = b[0]-a[0], b[1]-a[1]; t = max(0, min(1, ((x-a[0])*dx + (z-a[1])*dz) / (dx*dx + dz*dz)))
            best = min(best, (math.hypot(x-a[0]-t*dx, z-a[1]-t*dz), a[2] + (b[2]-a[2])*t))
    return best
# Ruas masjid-stasiun menurut Street View Februari 2025: jalan dan rel berjalan hampir datar di atas tanggul, pasar di sisi
# timurnya sekitar tiga meter lebih rendah di balik tembok penahan, dan lapangan di sisi barat rata dengan rel. Angka = taksiran.
garis = lambda z, t: float(np.interp(z, [a for a, _ in t], [b for _, b in t]))
RENDAH = [(130, 9), (200, 8.9), (270, 9), (292, 9.2), (310, 11.4), (328, 11.5), (345, 10.2), (368, 8.5), (396, 7.8), (432, 8.5), (452, 9.4), (464, 12.1), (490, 12.5)]
TEPI = [(188, 6.7), (191, 8.8), (265, 8.8), (268, 6.7), (430, 6.7), (433, 5.3), (460, 5.3)]
BARAT = [(130, 26), (245, 30), (262, 54), (366, 54), (384, 32), (398, 26), (432, 10), (480, 12)]
def koridor(x, z, h):
    if not (-150 < x < 110 and 105 < z < 500): return h
    o, zz = posisiRuas(x, z); H = tinggiRel(zz) - NOL
    w = tapak(max(0, min(1, (zz-116) / 16))) * tapak(max(0, min(1, (497-z) / 14))) * tapak(max(0, min(1, (airDekat(x, z)[0]-5) / 6)))
    if o < 0: t = H; w *= bobot(-o, garis(zz, BARAT), garis(zz, BARAT) + 18)
    else:
        e = garis(zz, TEPI); s = max(0, min(1, (o-e) / 1.2))
        if abs(zz - 186) < 3: s = max(0, min(1, (o-9) / 9))  # tangga gapura turun ke pasar
        t = H*(1-s) + garis(zz, RENDAH)*s; w *= bobot(o, 20, 46)
    return h*(1-w) + (t + NOL)*w
def tanah(x, z, d): return koridor(x, z, tanahKota(x, z, d))
def tanahKota(x, z, d):
    h = tanahDasar(x, z, d)
    if not (-290 < x < 0 and -370 < z < 200): return h
    (da, ha), (db, hb) = garisTinggi(x, z, ATAS), garisTinggi(x, z, BAWAH)
    ea, eb = max(0, da - 2.9), max(0, db - 2.9); s = eb / (ea + eb) if ea + eb > 0 else db / (da + db + 1e-9)
    w = bobot(min(ea, eb), 0, 20) * tapak(max(0, min(1, (airDekat(x, z)[0] - 5) / 6)))
    return h*(1-w) + (ha*s + hb*(1-s))*w
# Badan jalan rata melintang: tinggi tanah di kiri kanan jalan mengikuti tinggi sumbunya, seperti di Street View.
JR = None
def rataJalan(x, z, h):
    r = np.hypot(JR[:, 0]-x, JR[:, 1]-z); k = r - JR[:, 3]; m = float(k.min())
    if m > 9: return h
    v = 1 / (np.maximum(k, 0.3) + 1)**5; t = float((v * JR[:, 2]).sum() / v.sum())
    w = bobot(m, 1, 9) * tapak(max(0, min(1, (airDekat(x, z)[0] - 5) / 6)))
    return h*(1-w) + t*w
def tanahDasar(x, z, d):
    h = tanahAsli(x, z, d)
    return rataJalan(x, z, h) if d < 60 and JR is not None else h
def tanahAsli(x, z, d):
    if d > 125: return kasar(x, z)
    h = tanah0(x, z, d)
    for a, b, r0, r1, t in HAL: w = bobot(math.hypot(x-a, z-b), r0 + 5, r1); h = h*(1-w) + t*w
    r, t = airDekat(x, z)
    if r < 160: h = max(h, t + 0.4)  # daratan tidak lebih rendah dari tepi sungai
    w = bobot(r, 11, 42)
    return h*(1-w) + t*w
jr = []
for w, q, g, _ in jalan:
    if w < 5: continue
    c = cacah(q, 4); y = rata([tanahAsli(x, z, 0) for x, z in c], 4)
    jr += [(x, z, h, w/2 + (7 if g == 5 else 2)) for (x, z), h in zip(c, y)]
JR = np.array(jr)
sumbu = lambda a, b, c, e: [*range(a, b, 30), *range(b, c, 6), *range(c, e + 1, 30)]
# Kisi 6 m di kota, 30 m di luar, dan 2-3 m di koridor jembatan dan tanggul karena beda tingginya terjadi dalam satu-dua meter.
AX = sorted({*sumbu(-870, -420, 510, 1020), *range(-186, 60, 2)}); AZ = sorted({*sumbu(-900, -480, 600, 1050), *range(-132, 48, 2), *range(132, 390, 3), *range(390, 470, 2)})
tinggi, boleh = [], ''
for z in AZ:
    for x in AX:
        d = dekat(x, z); tinggi.append(round((tanah(x, z, d) - NOL) * 10)); boleh += '1' if d < 38 else '0'

def kosong(x, z, r):
    if any(di_dalam(x, z, p) for p in semua): return False
    if any(jarak(x, z, a, b) < w/2 + r for a, b, w in segs): return False
    if any(jarak(x, z, a, b) < 5 + r for q in sungai for a, b in zip(q, q[1:])): return False
    if any(jarak(x, z, a, b) < 3 + r for q in rel for a, b in zip(q, q[1:])): return False
    return all(jarak(x, z, a, b) > r + 1.5 for p in semua if abs(p[0][0]-x) < 70 and abs(p[0][1]-z) < 70 for a, b in zip(p, p[1:]))
pohon = []
while len(pohon) < 330:
    x, z = random.uniform(-330, 450), random.uniform(-420, 540)
    if kosong(x, z, 2.2) and all(math.hypot(x-a, z-b) > 9 for a, b, _ in pohon): pohon.append((x, z, random.choice([0, 0, 0, 1])))

datar = lambda q: [v for x, z in q for v in (r1(x), r1(z))]
taman = next(datar(P(e)) for e in D if e['id'] == 625692668)
out = {'jalan': [[w, datar(q), *p] for w, q, *p in jalan], 'sungai': [datar(q) for q in sungai], 'rel': [datar(q) for q in rel], 'dek': [[w, int(r), datar(q), 12] for w, r, q in dek] + [
    # 2 jembatan jalan, 3 jembatan rel, 4 jembatan orang ke pasar, 5 teras di atas kios
    [8.2, 2, [30.1, 433.1, 18.1, 393.6], 11.5], [3.4, 3, [12.4, 393.6, 24.9, 434.7], 11.5],
    [2.8, 4, [19.6, 381.6, 36.6, 376.6], 11.5], [8.6, 5, [-20.6, 211, -12.6, 239.6], 11.85]], 'taman': taman,
       'bangunan': bangunan, 'pohon': [[r1(x), r1(z), k] for x, z, k in pohon],
       'kontur': {'x': AX, 'z': AZ, 'h': tinggi, 'boleh': boleh}}
with open('../src/peta-data.js', 'w', encoding='utf-8', newline='\n') as f:
    f.write('// Dibuat oleh peta/olah.py. Data peta (c) kontributor OpenStreetMap (ODbL).\nexport default ' + json.dumps(out, separators=(',', ':'), ensure_ascii=False) + ';\n')
print({k: len(v) for k, v in out.items()}, min(tinggi) / 10, max(tinggi) / 10, 'sungai', 'halaman', [round(h[4], 1) for h in HAL], os.path.getsize('../src/peta-data.js'))
print([b[3] for b in bangunan if len(b) > 3])

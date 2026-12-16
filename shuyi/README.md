# Shuyi Malaysia (revamp)

Landing page beranimasi untuk Shuyi (书亦烧仙草) Malaysia. Konsep, gambar sebelum/sesudah,
rencana animasi dan prompt Dreamina ada di `docs/konsep/`.

```bash
npm install            # sekali, dari root repo
npm run dev:shuyi      # http://localhost:4321
npm run build:shuyi    # hasil statis di shuyi/dist/
```

## Isi halaman

1. **Hero** (dipin, scroll 220%): latar coklat tua + motif peony emas, tulisan SINCE / 2007 dan
   GRASS JELLY, gelas mengambang, label HUD dengan garis ke lapisan gelas, daun cincau di tepi
   yang bergoyang, tetes air jatuh dari ujung daun atas ke permukaan cincau (riak + cipratan),
   potongan jelly di depan, badge Halal, 书亦烧仙草 vertikal, gerak kecil mengikuti mouse.
   Saat discroll gelas tegak dan berputar, label berganti ke set kedua, lalu latar berubah ke warna susu.
2. **What's inside** (dipin): gelas dipotong 5 lapisan yang merenggang, nomor 01 sampai 05.
3. **Best sellers**: 5 menu dari situs Shuyi, digeser horizontal saat scroll.
4. **Story**: teks dari situs Shuyi, angka 2007 / 5000+ / 80%+ berhitung naik.
5. **Halal & Franchise**: event sertifikasi Halal 04.07.2026 dan ajakan franchise, link ke halaman Shuyi.
6. **Footer / lokasi**: alamat kantor, link ke halaman lokasi Shuyi.

Semua teks, menu dan alamat diambil dari shuyimalaysia.com.my (`src/config.ts`, objek `site`).
Judul pendek seperti "Five cups people come back for." dan "19 years of grass jelly" tulisan kita.
`prefers-reduced-motion` mematikan semua gerak besar.

## Aset sekarang (cadangan)

| File | Asal |
|---|---|
| `public/assets/brand/cup.webp` | foto gelas Signature dari situs Shuyi, latar dihapus (423×1001) |
| `public/assets/brand/dish.webp` | mangkuk jelly + kacang merah dari foto yang sama |
| `public/assets/brand/peony-line.webp` | motif peony emas dari gelas, untuk latar |
| `public/assets/brand/logo-light.png`, `logo-dark.png` | logo Shuyi |
| daun cincau | SVG yang dibuat kode (`src/lib/leaves.ts`), tidak perlu file |

Tanpa aset Dreamina halaman sudah lengkap. Bedanya: gelas tidak bisa berputar 360 penuh
(foto datar), jadi saat scroll gelas tegak dan memutar 3D kecil saja.

## Aset Dreamina

Semua pengaturan ada di `src/config.ts` objek `assets`. Taruh file, ubah angka, selesai.
Nomor prompt mengikuti `docs/konsep/rencana-animasi-dan-prompt-dreamina.md`.

### 1. Gelas berputar 360 (prompt no. 2) — paling penting

1. Potong video jadi frame WebP lebar 1080 px:
   ```bash
   mkdir -p shuyi/public/assets/frames
   ffmpeg -i shuyi-spin.mp4 -vf "fps=24,scale=1080:-1" -c:v libwebp -quality 80 \
     shuyi/public/assets/frames/%03d.webp
   ```
   Hasilnya `001.webp`, `002.webp`, ... (5 detik = 120 frame, sekitar 4 sampai 6 MB total).
2. Hitung jumlahnya: `ls shuyi/public/assets/frames | wc -l`
3. Di `config.ts` isi `spinFrames.count` dengan angka itu.
4. Latar frame:
   - Kalau latar video gelap polos (#15110C seperti di prompt): `blend: 'lighten'`. Cepat, tanpa olah lagi.
   - Lebih bersih: buat latar transparan lalu `blend: 'normal'`:
     ```bash
     ffmpeg -i shuyi-spin.mp4 -vf "fps=24,scale=1080:-1,colorkey=0x15110C:0.12:0.08,format=yuva420p" \
       -c:v libwebp -quality 80 -lossless 0 shuyi/public/assets/frames/%03d.webp
     ```
     Kalau tepi gelas ikut hilang, turunkan angka `0.12`.
5. Kalau gelas di frame tidak pas dengan foto diam (lebih kecil/geser), atur
   `spinFrames.fit` (`scale` 1.1 = 10% lebih besar, `x`/`y` dalam persen).

Di HP otomatis hanya tiap frame ke-2 yang dipakai (`mobileStep: 2`).
Frame dimuat bertahap (tiap frame ke-8 dulu), jadi halaman tetap cepat terbuka.

### 2. Foto gelas utama (prompt no. 1) — opsional

Foto asli Shuyi sudah dipakai. Kalau mau ganti dengan hasil Dreamina:
hapus latar (latar harus transparan), simpan WebP tinggi sekitar 1000 px ke
`public/assets/brand/cup.webp`, lalu ubah `cupAspect` ke lebar ÷ tinggi gambar baru.
Batas lapisan (`layers[].from` / `to`, dalam piksel dari atas pada tinggi 1001) dan titik label
(`anchor`, x dan y 0 sampai 1) perlu disesuaikan dengan gambar baru.

### 3. Potongan grass jelly depan (prompt no. 3) — opsional

Hapus latar, simpan `public/assets/brand/jelly-front.webp` (lebar sekitar 600 px, transparan),
lalu ubah `jellyFront` ke `/assets/brand/jelly-front.webp`.

### 4. Daun cincau PNG (prompt no. 4) — opsional

Hapus latar, simpan PNG/WebP transparan di `public/assets/leaves/`, lebar sekitar 800 px.
Isi `leafImages` dengan 6 path, urutannya:

| # | Tempat | Arah gambar |
|---|---|---|
| 1 | atas tengah, menggantung, **tetes jatuh dari sini** | batang di tengah atas, ujung daun di tengah bawah |
| 2 | kanan atas | batang dari kanan |
| 3 | kiri bawah | batang dari bawah |
| 4 | kanan bawah | batang dari bawah |
| 5 | kiri belakang (diblur) | bebas |
| 6 | kanan belakang (diblur) | bebas |

Contoh: `leafImages: ['/assets/leaves/1.webp', '/assets/leaves/2.webp', ...]`.
Daun berayun dari tengah atas gambar, jadi pangkal batang sebaiknya di situ.
Kurang dari 6 boleh, sisanya tetap SVG.

### 5. Video loop tetesan (prompt no. 5) — tidak disarankan

Tetes GSAP sudah jatuh tepat ke gelas. Kalau tetap mau video:
```bash
ffmpeg -i daun-loop.mp4 -vf "scale=720:-1" -c:v libvpx-vp9 -b:v 0 -crf 36 -an \
  shuyi/public/assets/video/daun-loop.webm
```
lalu `dripLoopVideo: '/assets/video/daun-loop.webm'`.

## Deploy (Cloudflare Pages)

Build command `npm run build:shuyi`, output `shuyi/dist`, root directory repo.

## Struktur

- `src/components/HeroShuyi.astro` + `src/scripts/hero.ts`: hero dan semua animasinya
- `src/components/Hud.astro`, `Sprig.astro`, `src/lib/leaves.ts`: label HUD, daun
- `src/components/LayersSection.astro`, `MenuSection.astro`, `StorySection.astro`,
  `HalalFranchise.astro`, `Footer.astro`, `Nav.astro`
- `template/src/components/FrameSequence.astro` + `template/src/scripts/frame-sequence.ts`:
  pemutar frame di canvas, bisa dipakai klien lain

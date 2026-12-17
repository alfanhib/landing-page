# Shuyi Grass Jelly & Tea Indonesia (revamp)

Landing page beranimasi untuk Shuyi (书亦烧仙草) Indonesia. Konsep versi Indonesia ada di
`docs/konsep/indonesia/` (gambar hero, storyboard, dan daftar perubahan). Konsep awal versi
Malaysia (tema gelap) tetap ada di `docs/konsep/`.

```bash
npm install            # sekali, dari root repo
npm run dev:shuyi      # http://localhost:4321
npm run build:shuyi    # hasil statis di shuyi/dist/
```

## Isi halaman

1. **Hero** (dipin, scroll 220%): kertas krem, lingkaran merah pucat, lanskap tinta tipis,
   tulisan SEJAK / 2007 dan CINCAU (merah), gelas mengambang, label lapisan dengan garis,
   daun cincau yang bergoyang dan meneteskan air ke permukaan cincau, badge Halal, harga
   "Mulai Rp25.000", daftar kota gerai, 书亦烧仙草 di kotak merah. Saat discroll gelas tegak dan
   berputar, panah 360° tergambar, label berganti ke set kedua, lalu latar memudar.
2. **Isi gelas** (dipin): gelas dipotong 5 lapisan yang merenggang, 01 sampai 05.
3. **Menu terlaris**: 6 kartu berfoto produk (gaya deretan gelas di shuyimd.com) dengan harga Indonesia,
   digeser horizontal saat scroll. Gelas naik dan tegak pelan saat kartunya masuk, dan sedikit
   terangkat saat kursor di atasnya.
4. **Tentang kami**: cerita merek, angka 2007 / 5 kota / 5.000+ gerai berhitung naik.
5. **Halal & Gerai**: kartu halal dan kartu merah berisi 5 kota, tombol ke pencarian gerai.
6. **Footer**: ajakan cari gerai, kota, Instagram @shuyi.indonesia.

Semua teks ada di `src/config.ts` (objek `site`). Sumbernya:
- menu, harga dan kota: artikel IDN Times 9 Mei 2026 (bisa sudah berubah, cek ulang sebelum tayang)
- cerita merek: diterjemahkan dari situs resmi Shuyi
- halal: hanya dari keterangan foto di artikel, belum ada halaman resmi. **Pastikan dulu sebelum tayang.**

Sengaja tidak dipakai karena belum bisa dipastikan: alamat kantor, nama perusahaan,
program kemitraan, tanggal Shuyi masuk Indonesia. Tombol "Cari gerai" membuka pencarian
Google Maps, karena situs resmi Indonesia belum ditemukan.
`prefers-reduced-motion` mematikan semua gerak besar.

## Foto menu

Foto ada di `public/assets/menu/` (WebP 720×720, latar putih, logo dan tulisan disclaimer di
foto aslinya dihapus). Di kartu, foto dicampur `multiply` sehingga latar putihnya jadi krem.
Semua dari situs resmi Shuyi Malaysia, karena Shuyi Indonesia belum punya foto produk di web:

| Menu Indonesia | File | Sumber |
|---|---|---|
| Signature Grass Jelly Milk Tea | `signature-grass-jelly-milk-tea.webp` | shuyimalaysia.com.my, produk "SHUYI GRASS JELLY TEA" (书亦烧仙草) |
| Camelia Fresh Milk Tea | `camelia-fresh-milk-tea.webp` | shuyimalaysia.com.my, Best Sellers "山茶花鲜奶茶 Camellia Fresh Milk Tea" |
| Grass Jelly Cool Cincau Tea | `grass-jelly-cool-tea.webp` | shuyimalaysia.com.my, produk "Oriental Grass Jelly Herbal Tea" (teh herbal dengan cincau) |

Belum ada foto yang jelas sama, jadi kartunya bertuliskan "Foto menyusul":
- **Milk Grass Jelly**: Malaysia hanya punya "Cheese Milk Grass Jelly" dan "Roasted Grass Jelly with Milk".
- **Cheese Lava Boba Grass Jelly**: tidak ada di situs Malaysia.
- **Creamy Mango Sago**: Malaysia punya "Mango Pomelo Sago" (ada jeruk bali), belum pasti sama.

Cara menambah foto: simpan WebP persegi berlatar putih di `public/assets/menu/`, lalu isi
`photo: '/assets/menu/nama-file.webp'` pada menu itu di `src/config.ts`. Foto dari Instagram
@shuyi.indonesia atau foto sendiri di gerai paling cocok. Sebelum tayang, sebaiknya pastikan
foto Malaysia boleh dipakai untuk Indonesia.

## Aset sekarang (cadangan)

| File | Asal |
|---|---|
| `public/assets/brand/cup.webp` | foto gelas Signature dari situs Shuyi, latar dihapus (423×1001) |
| `public/assets/brand/dish.webp` | mangkuk cincau + kacang merah dari foto yang sama |
| `public/assets/brand/logo-red.png` | logo Shuyi merah (dibuat dari logo putih) |
| `public/assets/brand/logo-light.png` | logo Shuyi putih, untuk footer gelap |
| daun cincau | SVG yang dibuat kode (`src/lib/leaves.ts`) |
| lanskap tinta | SVG yang dibuat kode (`src/lib/ink.ts`) |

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
4. Latar frame (tema sekarang krem, jadi video sebaiknya berlatar putih/krem polos, bukan gelap):
   - Latar putih atau krem polos: `blend: 'multiply'`. Cepat, tanpa olah lagi. Bayangan ikut terlihat.
   - Lebih bersih: buat latar transparan lalu `blend: 'normal'`:
     ```bash
     ffmpeg -i shuyi-spin.mp4 -vf "fps=24,scale=1080:-1,colorkey=0xEDE4D3:0.10:0.06,format=yuva420p" \
       -c:v libwebp -quality 80 -lossless 0 shuyi/public/assets/frames/%03d.webp
     ```
     Ganti `0xEDE4D3` dengan warna latar video (putih = `0xFFFFFF`). Kalau tepi gelas yang
     bening ikut hilang, turunkan angka `0.10`.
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
lalu `dripLoopVideo: '/assets/video/daun-loop.webm'` (video berlatar krem, dicampur dengan `multiply`).

## Deploy (Cloudflare Pages)

Build command `npm run build:shuyi`, output `shuyi/dist`, root directory repo.

## Struktur

- `src/components/HeroShuyi.astro` + `src/scripts/hero.ts`: hero dan semua animasinya
- `src/components/Hud.astro`, `Sprig.astro`, `src/lib/leaves.ts`: label HUD, daun
- `src/lib/ink.ts`: lanskap tinta di belakang gelas
- `src/components/LayersSection.astro`, `MenuSection.astro`, `StorySection.astro`,
  `HalalGerai.astro`, `Footer.astro`, `Nav.astro`
- `template/src/components/FrameSequence.astro` + `template/src/scripts/frame-sequence.ts`:
  pemutar frame di canvas, bisa dipakai klien lain

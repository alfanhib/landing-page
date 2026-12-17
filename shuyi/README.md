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

1. **Hero cat air** (dipin, scroll 220%; desain no. 2 di `docs/konsep/indonesia/` atau
   `shuyi-konsep/indonesia/06-hero-cat-air-2-ide-baru.jpg`): kertas krem bertepi sobek, bukit
   hijau cat air, awan potongan kertas yang melayang, logo SHUYI TEA BAR, judul serif merah
   "Satu Rasa Cincau, sejak 2007.", 一味仙草 tegak, gelas di atas nampan bambu berisi daun cincau
   dengan pemandangan berkabut di mulut gelas, segel 19 TAHUN, dan baris "21 gerai baru sampai
   Februari". Saat discroll gelas pindah ke tengah dan membesar, label lapisan muncul (dua set),
   panah 360° tergambar, lalu latar memudar.
   Fakta dari Instagram @shuyi.indonesia (dilihat 17 Des 2026, belum dicek ulang): nama SHUYI TEA
   BAR, "No. 1 World Grass Jelly & Tea", ulang tahun ke-19, 21 gerai baru sampai Februari di
   Jakarta, Bali, Surabaya, Makassar, Batam, Manado. Semuanya di objek `hero` di `src/config.ts`.
2. **Isi gelas** (dipin): gelas dipotong 5 lapisan yang merenggang, 01 sampai 05.
3. **Menu terlaris**: 6 kartu berfoto produk (gaya deretan gelas di shuyimd.com) dengan harga Indonesia,
   digeser horizontal saat scroll. Gelas naik dan tegak pelan saat kartunya masuk, dan sedikit
   terangkat saat kursor di atasnya.
4. **Tentang kami**: cerita merek, angka 2007 / 5 kota / 5.000+ gerai berhitung naik.
5. **Halal & Gerai**: kartu halal dan kartu merah berisi 5 kota, tombol ke pencarian gerai.
6. **Footer**: ajakan cari gerai, kota, Instagram @shuyi.indonesia.

Tema cat air dibawa ke semua section: tepi atas tiap section seperti kertas sobek, noda cat
hijau dan merah muda pucat, judul Playfair Display merah. Menu Promo di navigasi membuka
Instagram, karena belum ada halaman promo.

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
| `public/assets/brand/cup.webp` | foto gelas Signature dari situs resmi Shuyi Malaysia (shuyimalaysia.com.my, IMG_2079_edited_edited.png), latar dihapus (423×1001). Versi 1320 px di situs itu tertutup piring di sisi kanan bawah, jadi versi ini tetap yang paling bersih |
| `public/assets/brand/logo-red.png` | logo Shuyi merah (dibuat dari logo putih) |
| `public/assets/brand/logo-light.png` | logo Shuyi putih, untuk footer gelap |
| daun cincau | SVG yang dibuat kode (`src/lib/leaves.ts`) |
| bukit cat air, tampah bambu, awan | SVG yang dibuat kode (`src/lib/ink.ts`, `HeroShuyi.astro`) |

Tanpa aset Dreamina halaman sudah lengkap. Bedanya: gelas tidak bisa berputar 360 penuh
(foto datar), jadi saat scroll gelas tegak dan memutar 3D kecil saja.

## Aset Dreamina

Prompt dan daftar lengkapnya ada di `docs/konsep/indonesia/prompt-dreamina-cat-air.md`
(nomor prompt di bawah mengikuti file itu). Semua pengaturan ada di `src/config.ts` objek
`assets`. Taruh file, isi path atau angka, selesai. Semua gambar dibuat berlatar krem polos
lalu dihapus latarnya, kecuali foto menu (latar putih, tidak perlu dihapus).

### Hero segar (aset baru, prompt di `docs/konsep/indonesia/07-hero-segar-prompt-dreamina.md`)

Semua efek air hero berasal dari video Dreamina, bukan GSAP (GSAP hanya untuk pindah posisi saat
gulir dan goyang kecil bahan, daun, awan, segel):

- **Intro** (`assets.spinFrames`): 240 frame video Gemini 10 detik (`public/assets/frames/001..240.webp`,
  1280x720). Tetes jatuh ke gelas, cairan memercik, bahan beterbangan mengitari gelas. Diputar SEKALI
  otomatis saat halaman dibuka (`introFps: 24`), lalu crossfade ke loop tetes. `spinFrames.fit` menaruh
  gelas di frame terakhir tepat di atas gelas loop. Label HUD baru muncul setelah intro.
  Latar dihapus tanpa rembg untuk bahan: gelas = komponen terbesar mask rembg, sisanya dipisah dari
  latar putih menurut warna (alpha = 1 - kanal terendah setelah dibagi latar), jadi bahan tidak sobek.
- **Loop tetes** (`assets.loopFrames`): 98 frame video 4 detik (`public/assets/drip/001..098.webp`,
  bingkai sama dengan intro). Satu tetes masuk dari tepi atas di `heroAnchors.dripOrigin`
  (x 0.59), jatuh ke jelly, riak kecil, lalu diulang terus. Diputar setelah intro selesai dan
  berhenti saat hero sudah lewat atau tab tersembunyi. `count: 0` = tanpa loop, tetes GSAP lama
  dipakai lagi. Ujung daun gantung otomatis disejajarkan ke `dripOrigin`.
- Prompt/pengaturan loop: Seedance 2.0 Mini, 4 detik, frame pertama dan terakhir sama-sama gambar
  gelas miring (frame `frames/001.webp`) supaya loop mulus. Potong dengan ffmpeg ke WebP, hapus
  latar dengan rembg supaya transparan, jadi `blend: 'normal'`.
- Semua frame dimuat dulu sebelum diputar (foto diam tampil selama itu). Layar kecil memakai tiap
  `mobileStep` frame. Reduced motion: tanpa intro dan loop, hanya foto diam.

Atur di `config.ts`: `heroCup` (foto diam, rasio, tinggi kotak), `heroAnchors` (titik label pada
frame 001), `floaters` (bahan melayang di tepi layar), `impactSplash` (percikan saat tetes kena, hanya dipakai tetes GSAP),
dan `leafImages` (daun gantung dari `public/assets/leaves/`). Flag `showTray`, `showMouth`,
`showOrbit` bernilai `false`; ubah ke `true` untuk memunculkan lagi tampah bambu, bukit di mulut
gelas, dan panah "360° · gulir". Bagian di bawah ini untuk versi putar 360 lama.

### Gelas berputar 360 (prompt no. 2) — paling penting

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
     ffmpeg -i shuyi-spin.mp4 -vf "fps=24,scale=1080:-1,colorkey=0xF4EEE3:0.10:0.06,format=yuva420p" \
       -c:v libwebp -quality 80 -lossless 0 shuyi/public/assets/frames/%03d.webp
     ```
     Ganti `0xF4EEE3` dengan warna latar video (putih = `0xFFFFFF`). Kalau tepi gelas yang
     bening ikut hilang, turunkan angka `0.10`.
5. Kalau gelas di frame tidak pas dengan foto diam (lebih kecil/geser), atur
   `spinFrames.fit` (`scale` 1.1 = 10% lebih besar, `x`/`y` dalam persen).

Di HP otomatis hanya tiap frame ke-2 yang dipakai (`mobileStep: 2`).
Frame dimuat bertahap (tiap frame ke-8 dulu), jadi halaman tetap cepat terbuka.

### Foto gelas utama (prompt no. 1) — opsional

Foto asli Shuyi sudah dipakai. Kalau mau ganti dengan hasil Dreamina:
hapus latar (latar harus transparan), simpan WebP tinggi sekitar 1000 px ke
`public/assets/brand/cup.webp`, lalu ubah `cupAspect` ke lebar ÷ tinggi gambar baru.
Batas lapisan (`layers[].from` / `to`, dalam piksel dari atas pada tinggi 1001) dan titik label
(`anchor`, x dan y 0 sampai 1) perlu disesuaikan dengan gambar baru.

### Tampah bambu (prompt no. 3)

Hapus latar, simpan `public/assets/brand/tray.webp` (transparan, rasio 1000:320, lebar sekitar
1600 px), lalu `trayImage: '/assets/brand/tray.webp'`. Tampah SVG di belakang dan daun SVG di
depan gelas hilang. Kalau mau daun tetap menutupi kaki gelas, simpan daun bagian depan saja
(kanvas sama) sebagai `tray-front.webp` dan isi `trayFrontImage`.

### Bukit di mulut gelas (prompt no. 4)

Hapus latar langitnya, simpan `public/assets/brand/mouth.webp` (transparan, rasio 300:230,
lebar sekitar 900 px), lalu `mouthImage: '/assets/brand/mouth.webp'`. Pita gelap di bawah
gambar duduk di bibir gelas.

### Daun cincau (prompt no. 5)

Hapus latar, simpan WebP transparan di `public/assets/leaves/`, lebar sekitar 800 px. Hero cat
air memakai 3 urutan dari `leafImages`:

| Urutan | Tempat | Arah gambar |
|---|---|---|
| 0 | menggantung di atas gelas, **tetes jatuh dari sini** | batang di tengah atas, ujung daun di tengah bawah |
| 4 | belakang tengah (diblur) | bebas |
| 5 | belakang kanan (diblur) | bebas |

Contoh: `leafImages: ['/assets/leaves/1.webp', '', '', '', '/assets/leaves/5.webp', '/assets/leaves/6.webp']`.
Daun berayun dari tengah atas gambar, jadi pangkal batang sebaiknya di situ. Isian kosong tetap SVG.

### Foto menu yang belum ada (prompt no. 7 sampai 9)

Simpan WebP 720×720 berlatar putih ke `public/assets/menu/` (nama file ada di file prompt), lalu
tambahkan `photo` ke menu itu di `site.bestSellers`. Ini ilustrasi Dreamina, bukan foto produk
asli: ganti dengan foto resmi Shuyi Indonesia sebelum halaman dipakai untuk klien.

### Video loop tetes (prompt no. 6) — tidak disarankan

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

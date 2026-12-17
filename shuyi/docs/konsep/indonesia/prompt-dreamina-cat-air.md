# Shuyi Indonesia: prompt Dreamina untuk hero cat air no. 2

Acuan gaya: `06-hero-cat-air-2-ide-baru.jpg`. Kertas krem, cat air lembut, bukit hijau,
daun cincau hijau tua, aksen merah Shuyi. File ini menggantikan prompt lama di
`../rencana-animasi-dan-prompt-dreamina.md` (versi Malaysia berlatar gelap #15110C).

Semua slot ada di `shuyi/src/config.ts` objek `assets` (dan `site.bestSellers` untuk foto menu).
Halaman sudah lengkap tanpa aset ini. Tiap aset bersifat drop-in: taruh file, isi path, selesai.
Cara memasang tiap file ada di `shuyi/README.md` bagian "Aset Dreamina".

Aturan umum untuk semua gambar:
- Unggah foto gelas Signature asli (`shuyi/public/assets/brand/cup.webp`) sebagai referensi
  setiap kali ada gelas, supaya cetakan gelas (peony, 书亦烧仙草) sama.
- Latar: **krem polos #F4EEE3** atau putih polos, supaya latar mudah dihapus jadi transparan.
  Jangan latar gelap, jangan ada teks atau logo tambahan.
- Hapus latar setelah generate (fitur remove background Dreamina atau tool lain), simpan WebP.

## Daftar aset

| # | Aset | Jenis | Ukuran / rasio | File tujuan | Slot di config |
|---|---|---|---|---|---|
| 1 | Foto gelas utama | Image | potret, tinggi ±1000 px | `public/assets/brand/cup.webp` | `assets.cupStill` + `cupAspect` |
| 2 | Gelas berputar 360 | Video, mulai dari gambar no. 1 | 9:16, 5 detik | `public/assets/frames/001.webp` dst. | `assets.spinFrames` |
| 3 | Tampah bambu berisi daun cincau | Image | 1000:320 (sekitar 25:8), lebar 1600 px | `public/assets/brand/tray.webp` (+ `tray-front.webp`) | `assets.trayImage` / `trayFrontImage` |
| 4 | Bukit berkabut di mulut gelas | Image | 300:230 (sekitar 4:3), lebar 900 px | `public/assets/brand/mouth.webp` | `assets.mouthImage` |
| 5 | Daun cincau (3 batang) | Image | potret, lebar ±800 px | `public/assets/leaves/1.webp`, `5.webp`, `6.webp` | `assets.leafImages` urutan 0, 4, 5 |
| 6 | Video loop tetes (tidak disarankan) | Video, mulai dari gambar no. 5 | 9:16, 4 detik | `public/assets/video/daun-loop.webm` | `assets.dripLoopVideo` |
| 7 | Milk Grass Jelly | Image | 1:1, 720 px | `public/assets/menu/milk-grass-jelly.webp` | `photo` di `site.bestSellers` |
| 8 | Cheese Lava Boba Grass Jelly | Image | 1:1, 720 px | `public/assets/menu/cheese-lava-boba-grass-jelly.webp` | `photo` di `site.bestSellers` |
| 9 | Creamy Mango Sago | Image | 1:1, 720 px | `public/assets/menu/creamy-mango-sago.webp` | `photo` di `site.bestSellers` |

Urutan yang paling terasa bedanya: **2** (gelas benar-benar berputar saat scroll), lalu **3** dan
**4** (tampah dan mulut gelas jadi foto, bukan gambar vektor), lalu **5**.

## 1. Foto gelas utama (Image, opsional)

Foto asli Shuyi sudah dipakai. Buat ini hanya kalau mau gelas yang lebih tajam, atau sebagai
gambar awal video no. 2.

```
Product photo of a tall clear plastic cup of Shuyi Signature Grass Jelly Milk Tea, exactly like
the reference: black glossy grass jelly cubes piled on top above the rim, golden raisins and
red beans and white nata de coco cubes in the middle, creamy beige milk tea below, peony
line-art print and the text 书亦烧仙草 printed on the cup. Cup standing upright, front view,
centered, full cup visible with margin. Soft even studio light from the left, gentle
reflection on the plastic, no shadow on the ground. Plain flat cream background #F4EEE3.
Sharp, high detail, photorealistic. No hands, no props, no extra text.
```
Hapus latar jadi transparan. Ganti lapisan (`layers[].from/to`) kalau proporsinya berubah, lihat README.

## 2. Gelas berputar 360 (Video, image-to-video dari gambar no. 1)

Gambar awal: hasil no. 1, atau `cup.webp` asli yang diberi latar krem polos.

```
The cup rotates slowly and smoothly a full 360 degrees on its vertical axis, turntable product
shot, constant speed, camera completely still, cup stays centered and the same size the whole
time. Grass jelly on top and the layers inside stay intact. Plain flat cream background
#F4EEE3 that never changes, even soft light, no shadow, no other objects. Seamless loop: the
last frame matches the first frame.
```
Pengaturan: 5 detik, 9:16, gerak kamera "static". Kalau putarannya kurang dari 360°, generate
ulang; frame terakhir harus kembali ke tampak depan.

## 3. Tampah bambu berisi daun cincau (Image)

Kanvas lebar 25:8. Gelas tidak ikut digambar: tengah tampah dibiarkan kosong karena gelas
berdiri di situ.

```
Watercolor illustration on cream paper: a round woven bamboo tray seen from a low 3/4 angle,
wide oval shape, warm straw-gold bamboo weave with a darker rim. Freshly picked mesona
(grass jelly herb, 仙草) sprigs scattered around the edge of the tray, small oval dark green
leaves with soft veins, some leaves hanging over the rim. The center of the tray is empty
(an object will stand there). Soft pastel watercolor washes, light pencil outlines, gentle
shadow under the tray. Plain flat cream background #F4EEE3. No cup, no text, no people.
```
Rasio 25:8 (kalau tidak ada, pakai 21:9 lalu potong ke 1000:320). Hapus latar.

Opsional `tray-front.webp`: dari gambar yang sama, hapus semuanya kecuali beberapa daun di
tepi depan tampah (ukuran kanvas tetap sama). Daun ini tampil di depan kaki gelas.

## 4. Bukit berkabut di mulut gelas (Image)

Gambar ini menempel di atas tumpukan cincau, jadi bagian bawahnya harus memudar ke transparan.

```
Small watercolor landscape on cream paper: soft layered green and blue-grey hills fading into
morning mist, a few tiny dark green mesona leaves standing up in the foreground at the bottom
edge, pale sky. Loose Chinese ink-and-wash style mixed with pastel watercolor, very soft
edges, lots of empty space at the top. The bottom edge is a straight dark green-black band
like the surface of grass jelly. Plain flat cream background #F4EEE3. No text, no sun.
```
Rasio 4:3. Hapus latar krem di bagian langit (biarkan bukit dan kabut). Pita gelap di bawah
akan duduk tepat di bibir gelas.

## 5. Daun cincau (Image, 3 gambar)

Generate 3 kali dengan prompt yang sama, lalu pilih yang arah batangnya pas.

```
Watercolor botanical illustration of one fresh mesona (grass jelly herb, 仙草) sprig: a thin
green stem with 2 to 3 pairs of small oval dark green leaves with soft veins and slightly
serrated edges, the stem starts at the top center of the image and the leaves hang downward.
One clear water droplet at the tip of the lowest leaf. Delicate pastel watercolor, light
pencil outline. Plain flat cream background #F4EEE3, single sprig, centered, no shadow,
no text.
```
| Urutan di `leafImages` | Tempat | Yang dipilih |
|---|---|---|
| 0 → `1.webp` | menggantung di atas gelas, tetes jatuh dari ujungnya | batang lurus, tetes di ujung bawah tengah |
| 4 → `5.webp` | belakang tengah (diblur) | bebas |
| 5 → `6.webp` | belakang kanan (diblur) | daun lebih lebar |

Isi `leafImages` dengan 6 isian, urutan 1 sampai 3 boleh string kosong `''`.

## 6. Video loop tetes (Video, image-to-video dari gambar no. 5, tidak disarankan)

Tetes dari GSAP sudah jatuh tepat ke gelas. Pakai ini hanya kalau mau tekstur air yang lebih nyata.

```
The mesona sprig sways gently in a light breeze, a water droplet slowly forms at the tip of
the lowest leaf and falls straight down out of frame, then a new droplet forms. Camera still,
plain flat cream background #F4EEE3 that never changes. Seamless loop.
```
4 detik, 9:16.

## 7 sampai 9. Foto menu yang belum ada

Ketiganya tidak ada di situs resmi Shuyi Malaysia, jadi kartunya masih "Foto menyusul". Hasil
Dreamina ini **gambar ilustrasi**, bukan foto produk asli. Sebelum halaman dipakai untuk
klien, sebaiknya diganti foto resmi dari Shuyi Indonesia.

Sama untuk ketiganya: unggah `cup.webp` sebagai referensi bentuk gelas, rasio 1:1, latar putih
polos (kartu menu memakai blend multiply, jadi putih ikut hilang). Tidak perlu hapus latar.

### 7. Milk Grass Jelly

```
Product photo of a tall clear plastic cup with the same shape and peony print as the
reference cup: black glossy grass jelly cubes in the bottom third, creamy white fresh milk
poured over, a soft swirl where milk meets jelly, a few grass jelly cubes on top. Upright,
front view, centered with margin, soft studio light, plain white background, no shadow,
photorealistic, no extra text.
```

### 8. Cheese Lava Boba Grass Jelly

```
Product photo of a tall clear plastic cup with the same shape and peony print as the
reference cup: black grass jelly cubes and dark brown tapioca boba pearls at the bottom,
beige milk tea in the middle, a thick golden-white cheese foam layer on top with a slightly
drippy edge like lava. Upright, front view, centered with margin, soft studio light, plain
white background, no shadow, photorealistic, no extra text.
```

### 9. Creamy Mango Sago

```
Product photo of a tall clear plastic cup with the same shape and peony print as the
reference cup: bright yellow creamy mango smoothie, small white sago pearls visible through
the cup, fresh mango cubes on top. Upright, front view, centered with margin, soft studio
light, plain white background, no shadow, photorealistic, no extra text.
```

Setelah itu tambahkan `photo: '/assets/menu/<nama-file>.webp'` ke menu yang sesuai di
`site.bestSellers`, dan tulis sumbernya (Dreamina) di tabel "Foto menu" di README.

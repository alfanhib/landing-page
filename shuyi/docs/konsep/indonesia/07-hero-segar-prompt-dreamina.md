# Shuyi Indonesia: prompt Dreamina untuk hero "segar" (gelas melayang + splash)

Acuan arah: gambar referensi Alf 17 Des 2026 (gelas miring melayang, daun meneteskan air dari
atas, bahan alami di pinggir). Latar tetap bukit cat air yang sekarang (SVG di `HeroShuyi.astro`).
Yang berubah: tampah bambu dan bukit di mulut gelas tidak dipakai lagi. Gelas melayang miring,
tetes air jatuh ke gelas, lalu splash, dan bahan minuman (daun cincau, cincau, kacang merah,
anggur, nata de coco) melayang di tepi layar.

Aturan umum:

* Unggah `shuyi/public/assets/brand/cup.webp` sebagai referensi setiap kali ada gelas.
* Latar krem polos #F4EEE3. Halaman berlatar krem, jadi frame video bisa dipasang dengan
  `blend: 'multiply'` tanpa hapus latar. Gambar diam dihapus latarnya, simpan WebP.
* Gaya foto nyata (photorealistic) supaya terlihat segar dan cocok dengan foto gelas asli.
  Tanpa teks, tanpa logo tambahan.

| # | Aset | Jenis | Rasio | File tujuan |
|---|---|---|---|---|
| A | Gelas miring melayang | Image | 9:16 | `public/assets/brand/cup-tilt.webp` |
| B | Tetes jatuh + splash | Video dari gambar A, 5 detik | 9:16 | `public/assets/frames/001.webp` dst. |
| C | Daun cincau gantung (3 varian) | Image | 9:16 | `public/assets/leaves/1.webp` dst. |
| D | Kubus cincau melayang | Image | 1:1 | `public/assets/ingredients/jelly.webp` |
| E | Kacang merah, anggur, nata de coco | Image | 1:1 | `public/assets/ingredients/toppings.webp` |
| F | Splash teh susu (sprite diam) | Image | 16:9 | `public/assets/ingredients/splash.webp` |

## A. Gelas miring melayang

```
Product photo of a tall clear plastic cup of Shuyi Signature Grass Jelly Milk Tea, exactly like
the reference: black glossy grass jelly cubes piled on top above the rim, golden raisins, red
beans and white nata de coco cubes in the middle, creamy beige milk tea below, peony line-art
print and the text 书亦烧仙草 printed on the cup. The cup floats in the air, tilted about 15
degrees to the right, full cup visible with margin, centered. Cold condensation droplets on the
plastic, fresh and icy look. Soft bright studio light from the upper left, gentle highlight on
the plastic, no shadow. Plain flat cream background #F4EEE3. Sharp, high detail,
photorealistic. No hands, no props, no extra text.
```

## B. Tetes jatuh + splash (video, frame awal = A)

```
The cup floats and bobs gently in the air, keeping its tilt. A clear water droplet falls from
the top of the frame and hits the top of the cup. On impact a fresh splash of clear water and
milk tea bursts outward around the cup in slow motion, with a few grass jelly cubes, red beans
and small mesona leaves flying out and slowly drifting away, tiny water droplets sparkling.
Camera completely still, cup stays centered and the same size. Plain flat cream background
#F4EEE3 that never changes, bright soft light, no shadow, no text.
```

Pengaturan: Seedance 2.0 Mini, 5 detik, 9:16, 720p, frame awal gambar A.
Dipotong jadi frame dan diputar mengikuti scroll (slot `assets.spinFrames`, `blend: 'multiply'`).

## C. Daun cincau gantung (3 varian)

```
Photorealistic fresh mesona (grass jelly herb, 仙草) sprig hanging from the top edge of the
image: a thin green stem with 2 to 3 pairs of small oval glossy green leaves with soft veins
and slightly serrated edges, leaves hanging downward. Wet with dew, one clear water droplet
forming at the tip of the lowest leaf. Soft bright light. Plain flat cream background #F4EEE3,
single sprig, no shadow, no text.
```

Generate 3 gambar sekaligus. Dipasang di atas gelas (tetes jatuh dari ujungnya) dan di
pojok kiri atas / kanan atas.

## D. Kubus cincau melayang

```
Photorealistic close-up of five glossy black grass jelly cubes floating in the air at
different angles, wet and shiny with tiny water droplets around them, a few small fresh
mesona leaves between them. Soft bright light. Plain flat cream background #F4EEE3, no
shadow, no text.
```

## E. Topping melayang

```
Photorealistic small group of drink toppings floating in the air: a few red beans, golden
raisins and white translucent nata de coco cubes, wet with tiny water droplets, slightly
scattered. Soft bright light. Plain flat cream background #F4EEE3, no shadow, no text.
```

## F. Splash teh susu (sprite)

```
Photorealistic high-speed photo of a wide crown splash of creamy beige milk tea with clear
water droplets, frozen in mid-air, splashing outward to both sides, open in the center (an
object will stand there). Bright soft light. Plain flat cream background #F4EEE3, no cup,
no shadow, no text.
```

Dipakai GSAP di sekitar gelas saat tetes menyentuh gelas (muncul, membesar, memudar).

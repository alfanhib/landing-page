# Shuyi: rencana animasi hero dan prompt Dreamina

> Catatan 17 Des 2026: ini versi Malaysia berlatar gelap. Untuk halaman Indonesia (hero cat air no. 2) pakai `indonesia/prompt-dreamina-cat-air.md`.

Konsep: hero gelap warna grass jelly, gelas Signature Grass Jelly Milk Tea asli Shuyi melayang miring, label bergaya HUD menunjuk ke lapisan isinya (grass jelly, grapes, coconut jelly, red beans, milk tea). Aksen dari isi Shuyi sendiri: merah logo Shuyi untuk tanda kecil, motif peony dari cetakan gelas, teks 书亦烧仙草 dari gelas, badge Halal, "Since 2007" dari brand story.

## Alur animasi (GSAP + ScrollTrigger + Lenis)

1. Saat halaman dibuka (sekitar 1,2 detik, satu timeline)
   - Kata SINCE, 2007, GRASS JELLY naik dari bawah garis (tiap baris dibungkus overflow hidden, y 100% ke 0, stagger 0.08, ease expo.out).
   - Gelas jatuh masuk: y +120 ke 0, rotasi 24° ke 13°, blur 6px ke 0.
   - Label muncul satu per satu: sudut kurung menggambar diri, garis penunjuk ditarik (stroke-dashoffset), teks mono diketik/scramble, tanda merah geser masuk.
   - Teks kecil kiri bawah dan nav fade up terakhir.
2. Diam (idle), lihat gambar 05
   - Gelas mengambang pelan: y ±8px dan rotasi ±1,5°, yoyo, sine.inOut, 3 detik.
   - Daun cincau (仙草, tanaman bahan grass jelly) di tepi frame: atas tengah menggantung di atas gelas, pojok kanan atas, kiri dan kanan bawah menutupi sebagian huruf GRASS JELLY. Daun jauh dibuat blur (filter blur 6 sampai 10px), daun dekat tajam, supaya ada kedalaman.
   - Daun bergoyang: tiap PNG daun diputar ±3° di pangkal batang (transform-origin di pangkal), sine.inOut, yoyo, repeat -1, durasi acak 4 sampai 6 detik dan delay acak supaya tidak serempak. Daun depan juga ikut parallax kecil mengikuti mouse (±10px) di desktop.
   - Tetesan air (loop, elemen SVG):
     a. Tetes membesar di ujung daun atas: scale 0 ke 1, 1,6 detik, sine.out.
     b. Tetes jatuh ke cincau di atas gelas: y ke titik permukaan, 0,45 detik, power2.in, scaleY 1 ke 1,6 saat jatuh.
     c. Saat kena: tetes hilang, 2 riak elips membesar dan memudar (0,6 detik), 3 sampai 4 cipratan kecil terlempar lalu jatuh.
     d. Jeda acak 1 sampai 3 detik, ulang. Titik jatuh dihitung dari posisi gelas saat itu, jadi tetap pas walau gelas mengambang.
   - Embun kecil di daun bawah berkilau pelan (opacity 0,6 ke 1, acak).
   - Semua animasi diam ini dipause lewat ScrollTrigger saat hero keluar layar (onLeave pause, onEnterBack play), supaya hemat baterai. Untuk prefers-reduced-motion semua diam.
   - Alternatif lebih gampang: satu video loop Dreamina (prompt no. 5) diputar sebagai latar tepi frame, dengan gelas dan teks tetap di atasnya. Kekurangannya: file lebih berat dan tetes tidak bisa jatuh tepat ke gelas yang bergerak. Saran saya pakai GSAP untuk tetes dan PNG daun dari Dreamina (prompt no. 4).
3. Scroll 0 sampai 40% (hero di-pin, end "+=250%", scrub 1)
   - Gelas berputar 360°: image sequence dari video Dreamina digambar ke <canvas>, frame dipilih dari progress scroll.
   - Headline naik dan memudar, label berganti ke lapisan lain, motif peony di latar ikut berputar pelan.
4. Scroll 40 sampai 100%
   - Canvas crossfade ke 5 potongan PNG lapisan gelas, lalu potongan itu merenggang (y berbeda tiap lapisan).
   - Warna latar di-tween dari gelap (#15110C) ke warna susu teh (#F1E9DC), label 01 sampai 05 masuk.

Cara pakai video Dreamina sebagai frame:
```
ffmpeg -i shuyi-spin.mp4 -vf "fps=24,scale=1080:-1" -c:v libwebp -quality 80 frames/%03d.webp
```
Muat semua frame ke array Image, lalu di ScrollTrigger onUpdate gambar frame ke-`Math.round(progress * (jumlah - 1))` ke canvas. Di HP pakai separuh frame dan ukuran 720 px. Untuk prefers-reduced-motion, tampilkan gambar diam saja.

## Prompt Dreamina

Unggah foto produk asli Shuyi (Signature Grass Jelly Milk Tea) sebagai gambar referensi supaya desain gelasnya sama.

### 1. Gambar produk utama (Image)
```
Studio product photo of one tall clear plastic cup of grass jelly milk tea. Glossy black grass jelly cubes piled above the rim, below them golden raisins, white coconut jelly cubes and red beans, then creamy beige milk tea filling the lower half. Gold engraved peony illustration and the text "SHUYI GRASS JELLY & TEA" printed on the cup. Whole cup in frame, centered, eye level, slight warm rim light from behind. Seamless solid very dark brown-black background, color #15110C, no props, no table, no reflections on background. Photorealistic, ultra sharp, high detail, 4K.
```
Rasio 3:4. Latar dibuat sama dengan warna website, jadi tidak perlu dipotong.

### 2. Video gelas berputar 360 (Video, image-to-video dari gambar no. 1)
```
The cup slowly rotates exactly one full 360 degree turn on its vertical axis at a constant speed, like a product turntable. Camera completely locked, no zoom, no pan, no camera shake. The jelly, raisins and milk tea stay still inside the cup. The solid dark background stays exactly the same the whole time. Even studio lighting, no flicker, no new objects. The last frame matches the first frame so it loops seamlessly.
```
Durasi 5 detik (atau 10 detik untuk putaran lebih halus), rasio 1:1, resolusi tertinggi yang tersedia. Kalau gelasnya ikut bergeser, ulangi dengan menambah "the cup stays in the exact center".

### 3. Potongan grass jelly untuk latar depan (Image)
```
Macro studio photo of a small cluster of glossy black grass jelly cubes with a few red beans, floating, isolated on a seamless solid very dark brown-black background #15110C. Soft warm light, shallow depth of field, photorealistic, sharp, 4K.
```
Buat 3 sampai 4 variasi. Dipakai untuk potongan jelly yang blur di depan dan belakang gelas (efek kedalaman, bergerak parallax saat scroll).

### 4. Daun cincau untuk tepi frame (Image)
```
Studio photo of a single sprig of Mesona chinensis (Chinese mesona, xian cao, the herb used to make grass jelly): a thin green stem with pairs of opposite oval serrated leaves with visible veins, fresh deep green, a few tiny clear water droplets on the leaves. Isolated on a seamless solid very dark brown-black background, color #15110C, nothing else in frame. Soft warm side light, photorealistic, sharp, high detail, 4K.
```
Buat 4 sampai 6 variasi (rasio 3:4 dan 9:16): ada yang tegak, ada yang menggantung ke bawah dengan satu daun di ujung. Latar sama dengan warna website, jadi cukup dipotong dengan alat hapus latar lalu disimpan PNG transparan. Kalau Dreamina membuat daun mint atau basil, tambahkan "not mint, not basil".

### 5. Video loop tetesan air dari daun (Video, image-to-video dari salah satu gambar no. 4, opsional)
```
The mesona leaves sway very gently as if in a soft breeze. A clear water droplet slowly forms at the tip of the lowest leaf, grows, then falls straight down out of the frame; then a new droplet forms. Camera completely locked, no zoom, no pan. The solid dark background stays exactly the same. Calm, slow, realistic motion, no flicker, no new objects. The last frame matches the first frame so it loops seamlessly.
```
Durasi 5 detik, rasio sesuai gambar. Dipakai hanya kalau memilih cara video, ekspor ke WebM/MP4 kecil:
```
ffmpeg -i daun-loop.mp4 -vf "scale=720:-1" -c:v libvpx-vp9 -b:v 0 -crf 36 -an daun-loop.webm
```

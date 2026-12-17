# Shuyi Indonesia: temuan branding dan yang perlu diubah di halaman

## Yang terlihat dari sumber publik (16 Des 2026)

Instagram @shuyi.indonesia meminta login, jadi feed-nya tidak terbaca. TikTok juga tidak bisa dibuka. Yang dipakai:

- **Foto gerai Tunjungan Plaza 3, Surabaya (halaman Grab Dine Out):** dinding krem terang, meja kayu muda, logo bulat merah 书 dengan tulisan putih besar "SHUYI GRASS JELLY", papan menu digital dengan label harga merah, label vertikal merah bertulisan Mandarin di dinding.
- **Poster di halaman yang sama:** latar kraft/krem, logo merah "SHUYI GRASS JELLY & TEA", judul huruf serif yang halus, kalimat promosi berbahasa Inggris.
- **Foto produk:** latar putih atau lukisan tinta pegunungan abu-abu (gaya 水墨). Gelas krem dengan peony emas yang sama dengan foto gelas yang sudah kita pakai.
- **Menu dan harga (artikel IDN Times, 9 Mei 2026, bisa sudah berubah):** Signature Grass Jelly Milk Tea Rp25.000/Rp30.000, Grass Jelly Cool Cincau Tea Rp20.000, Cheese Lava Boba Grass Jelly Rp25.000, Milk Grass Jelly Rp28.000/Rp33.000, Camelia/Jasmine Green/Oolong Fresh Milk Tea Rp23.000/Rp27.000, Lemon Black Tea Rp18.000, Fresh Fruit Tea Rp28.000 sampai Rp40.000, Creamy Mango Sago Rp40.000, topping Rp5.000.
- **Gerai menurut artikel:** Surabaya, Malang, Depok, Lombok, Makassar.
- **Halal:** keterangan foto di artikel menyebut sertifikat halal Shuyi Indonesia. Belum ada halaman resmi yang memastikannya.

Yang belum bisa dipastikan: font resmi, nada tulisan di Instagram, situs resmi Indonesia, dan apakah ada program kemitraan di Indonesia.

## Arah desain versi Indonesia

Terang, bukan gelap: kertas krem ke kraft, logo dan aksen merah, lanskap tinta tipis di belakang gelas, lingkaran merah pucat dari logo bulat Shuyi. Gelas, putaran 360°, daun cincau dan tetesan air tetap sama.

## Yang perlu diubah di PR #2 (branch claude/shuyi-landing-page)

Belum ada kode yang diubah.

1. **shuyi/src/styles/shuyi.css:** ganti tema dari gelap ke terang. `--jelly #15110c` tidak lagi jadi latar, ganti dengan krem/kraft. Teks jadi tinta gelap, merah tetap #da252e, emas dikurangi. `.nav.is-light` jadi bawaan, kotak HUD dibalik jadi kotak gelap dengan teks krem. Latar hero diganti lanskap tinta + lingkaran merah, bukan gradasi cokelat.
2. **shuyi/src/config.ts (`site`):** semua isi Malaysia diganti. Teks Indonesia untuk signature dan cerita, menu terlaris dan harga Indonesia, kategori, data halal Indonesia, perusahaan PT Shuyi F&B Indonesia (alamat lengkap belum ditemukan), daftar kota gerai, Instagram @shuyi.indonesia. Link ke shuyimalaysia.com.my dihapus.
3. **HeroShuyi.astro:** teks "Since / 2007 / Grass Jelly" jadi "Sejak / 2007 / Cincau", "Certified · MY" jadi "Indonesia", tambah label harga "Mulai Rp25.000", "Scroll" jadi "Gulir", label vertikal 书亦烧仙草 jadi kotak merah.
4. **Hud.astro dan `layers` di config.ts:** nama lapisan ke bahasa Indonesia (Cincau, Anggur, Nata de coco, Kacang merah, Teh susu segar). Isi lapisan gelas Indonesia perlu dicek dulu.
5. **Nav.astro:** menu jadi Menu, Halal, Gerai, Tentang kami, tombol "Cari gerai" berwarna merah, logo merah (bukan putih).
6. **MenuSection.astro:** judul dan kategori ke bahasa Indonesia, tampilkan harga per menu.
7. **StorySection.astro:** cerita dan angka disesuaikan (Shuyi di Indonesia sejak Juni 2024, merek sejak 2007).
8. **HalalFranchise.astro:** teks lingkaran "SHUYI MALAYSIA" jadi Indonesia. Bagian kemitraan disimpan atau dihapus tergantung apakah Shuyi Indonesia membuka kemitraan.
9. **Footer.astro:** alamat Kuala Lumpur, link situs Malaysia, dan #shuyi_my diganti data Indonesia, tambah daftar kota gerai.
10. **Halaman dasar (`<html lang>`):** jadi `id`. Judul dan deskripsi SEO ke bahasa Indonesia.
11. **Aset:** logo merah perlu dibuat (sekarang hanya versi putih dan gelap). Prompt Dreamina untuk daun dan latar perlu ganti ke latar krem atau transparan, bukan latar gelap #15110C.

## Keputusan 17 Des 2026: hero cat air nomor 2

Alf memilih **hero nomor 2** (`06-hero-cat-air-2-ide-baru.jpg`, banding di `07-banding-hero-cat-air.jpg`). Ini menggantikan hero krem dengan lanskap tinta di `02-hero-indonesia.jpg`.

Isi hero 2, semuanya diambil dari Instagram @shuyi.indonesia:
- Gaya cat air: kertas krem, sapuan pastel dengan tepi lebih gelap, awan potongan kertas berbayang, kabut abu-biru di tepi, tepi kertas tidak rata.
- Logo **SHUYI TEA BAR** warna merah.
- Kiri: baris kecil "NO. 1 WORLD GRASS JELLY & TEA", judul serif tebal merah "Satu Rasa / Cincau,", lalu "sejak 2007." miring warna cokelat, paragraf singkat, tombol merah LIHAT MENU dan tombol garis CARI GERAI.
- Kanan: gelas berdiri di tampah bambu penuh daun cincau. Mulut gelas jadi kolam cincau dengan bukit hijau berkabut dan awan kertas. Daun cincau menggantung dan menetes ke kolam (animasi saat hero diam).
- Segel merah "19 TAHUN" (ulang tahun ke-19), tulisan vertikal 一味仙草.
- Bawah: "21 GERAI BARU SAMPAI FEBRUARI" dan JAKARTA · BALI · SURABAYA · MAKASSAR · BATAM · MANADO.
- Menu: MENU, GERAI, PROMO, tombol CARI GERAI.

Belum diterapkan ke kode PR #2. Kalau diterapkan, poin 1 (tema), 3 (copy hero), 5 (nav/logo) dan 8 (daftar kota) di atas ikut berubah, dan prompt Dreamina perlu aset baru: tampah bambu dengan daun cincau dan bukit cat air di mulut gelas, latar krem atau transparan.

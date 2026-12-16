# Landing pages

Satu repo untuk semua landing page statis beranimasi. Stack: **Astro + Tailwind v4 + GSAP (ScrollTrigger) + Lenis**.
Workspace pakai **npm workspaces** (cukup Node 20+, tanpa alat tambahan).

```
template/        komponen yang dipakai ulang (@landing/template)
  components/    ChromaScrubStage (video hijau di-key WebGL, diputar ikut scroll),
                 PinnedSection, RevealLine, ProductCard, Hero, ContactSection
  layouts/       BaseLayout (meta + Lenis + GSAP + animasi muncul)
  scripts/       smooth-scroll.ts (Lenis di gsap.ticker), reveal.ts, chroma-scrub/
  test/          uji rute frame worker tanpa browser
red-tile-soda/   port dari halaman single-file Cherry Float
shuyi/           kerangka revamp Shuyi Malaysia (konsep di shuyi/docs/konsep)
```

## Jalankan

```
npm install
npm run dev:red-tile-soda     # http://localhost:4321
npm run dev:shuyi
npm run build                 # build semua situs ke <situs>/dist
npm test -w @landing/template # cek rute frame video
```

## Aset video Red Tile Soda

Bawaan halaman memuat video dari cloudfront. Kalau gagal (CORS) atau mau dibawa sendiri,
taruh 4 file di `red-tile-soda/public/assets/` (nama file ada di README folder itu), lalu:

- buka `http://localhost:4321/?local`, atau
- build dengan `PUBLIC_ASSET_MODE=local npm run build:red-tile-soda` supaya situs langsung pakai file lokal.

Butuh browser dengan WebCodecs + WebGL2 + OffscreenCanvas (Chrome/Edge terbaru, Safari 17+).
Selama frame belum siap, halaman menampilkan foto gelas kosong. Di Console,
"frame cache complete: 355 frames" berarti semua frame sudah ter-cache.

## Klien baru

1. Salin folder `shuyi/` jadi `<klien>/`, ganti `name` di `package.json`.
2. Tambahkan folder itu ke `workspaces` di `package.json` root, lalu `npm install`.
3. Pakai komponen dari `@landing/template/components/...`.

## Deploy (nanti)

Cloudflare Pages, satu project per klien, semuanya dari repo ini. Root directory dibiarkan
kosong (root repo, supaya workspace ikut terpasang), build command `npm run build -w <klien>`,
output directory `<klien>/dist`.

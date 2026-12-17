# Leaf / Still

Landing demo merek matcha fiktif "LEAF / STILL": cerita scroll empat babak (Grind, Pour, Sip, Shop).
Babak 1 sampai 3 adalah satu film yang di-scrub ikut scroll lewat cache frame WebCodecs.

Satu file statis: `index.html`, tanpa build. Jalankan dengan server statis apa saja, misalnya:

```
npm run dev:leaf-still        # http://localhost:4330
```

Catatan:
- Video dan gambar dimuat langsung dari CDN Higgsfield (cloudfront + images.higgs.ai) milik akun orang lain,
  jadi bisa hilang sewaktu-waktu. Untuk dipakai klien sungguhan, ganti dengan aset hasil generate sendiri.
- Font dimuat dari Google Fonts (Rammetto One, Outfit 500, DM Sans 400/500/700).
- Butuh WebCodecs + OffscreenCanvas (Chrome/Edge terbaru, Safari 17+). Tanpa itu halaman memakai foto diam.
- Debug: `__s()` di Console memberi `{ sy, nFrames, tPour, shopIn, dF }`.

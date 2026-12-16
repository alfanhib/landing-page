import type { ChromaScrubConfig } from '@landing/template/scripts/chroma-scrub/types';

/**
 * Pengaturan video Cherry Float. Angka-angka ini diambil persis dari versi
 * single-file (red-tile-soda/_src di folder proyek).
 *
 * Aset: bawaan dari cloudfront. Simpan 4 file di public/assets/ lalu buka
 * dengan ?local, atau build dengan PUBLIC_ASSET_MODE=local supaya situs
 * langsung memakai file lokal.
 */
const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';

export const glassConfig: ChromaScrubConfig = {
  fps: 24,
  total: 355, // 14.79 detik
  keys: [[0, 0], [1.05, 3.1], [2.35, 190 / 24], [3.35, 'end']],
  notes: [
    [0.5, 3.45, 'dark cherry syrup'],
    [3.5, 5.2, 'clear ice'],
    [5.25, 8.9, 'cold soda'],
    [9.1, 10.45, 'blush cream'],
    [10.5, 11.65, 'cocoa dust'],
    [11.7, 13.3, 'a slow stir'],
    [13.35, null, 'cherries on top'],
  ],
  geometry: { rim: 0.547, base: 0.892, gw: 0.456 },
  // A 0-123 | campuran A124-126 + B0-2 | B 3-96 -> 127-220 | A 227-360 -> 221-354
  timeline: [
    { type: 'clip', clip: 0, from: 0, to: 123, at: 0 },
    { type: 'blend', at: 124, base: { clip: 0, from: 124, to: 126 }, over: { clip: 1, from: 0, to: 2 } },
    { type: 'clip', clip: 1, from: 3, to: 96, at: 127 },
    { type: 'clip', clip: 0, from: 227, to: 360, at: 221 },
  ],
  // klip B digeser 9,-3 dan diperbesar supaya gelasnya pas dengan klip A
  clipPlaces: [null, { x: 9, y: -3, w: 1099, h: 1954, pad: { w: 10, color: '#08a443' } }],
  assets: {
    clips: [
      CDN + 'hf_20261211_150315_39226edb-0050-43ce-8e18-5664045f3339.mp4',
      CDN + 'hf_20261211_184302_9ba11d5a-ed37-4ff5-a21d-db8b1d7336fc.mp4',
    ],
    stillEmpty: CDN + 'hf_20261211_090451_b2391564-aa45-40cf-8781-f70f9da2b319.png',
    stillFull: CDN + 'hf_20261211_100115_3e8b073c-0b4a-4dca-a752-dfcd54eff77f.png',
    proxy: true,
  },
  localAssets: {
    clips: ['/assets/clip-a.mp4', '/assets/clip-b.mp4'],
    stillEmpty: '/assets/still-empty.png',
    stillFull: '/assets/still-full.png',
  },
  assetMode: import.meta.env.PUBLIC_ASSET_MODE === 'local' ? 'local' : 'remote',
  globalOverride: 'RTS_ASSETS',
};

/** kartu pesanan muncul setelah scroll 3.15 tinggi layar */
export const CARD_AT = 3.15;

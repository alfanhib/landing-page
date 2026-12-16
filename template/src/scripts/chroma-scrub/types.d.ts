/** Konfigurasi ChromaScrub. Semua posisi klip memakai satuan lebar 1080 px. */
export interface ChromaScrubAssets {
  /** URL video berlatar hijau, urut sesuai indeks `clip` di timeline */
  clips: string[];
  /** foto gelas kosong, tampil selama frame belum siap */
  stillEmpty?: string;
  /** foto gelas penuh, tampil di akhir kalau frame tidak ada */
  stillFull?: string;
  /** false = tanpa proxy; string = template dengan {url}; true = proxy bawaan */
  proxy?: boolean | string;
  /** URL mp4box.all.min.js (bawaan: disajikan dari paket npm) */
  mp4box?: string;
}
export type TimelineEntry =
  | { type: 'clip'; clip: number; from: number; to: number; at: number }
  | {
      type: 'blend';
      at: number;
      base: { clip: number; from: number; to: number };
      over: { clip: number; from: number; to: number };
    };
export interface ClipPlace { x: number; y: number; w: number; h: number; pad?: { w: number; color: string } }
export interface ChromaScrubConfig {
  fps: number;
  total: number;
  /** [posisi scroll dalam tinggi layar, detik video atau 'end'] */
  keys: [number, number | 'end'][];
  /** [mulai detik, selesai detik atau null (sampai akhir), teks] */
  notes?: [number, number | null, string][];
  /** posisi bibir gelas, dasar gelas, lebar gelas (pecahan dari frame) */
  geometry: { rim: number; base: number; gw: number };
  timeline: TimelineEntry[];
  /** posisi tiap klip saat digambar (null = penuh 1080x1920) */
  clipPlaces?: (ClipPlace | null)[];
  assets: ChromaScrubAssets;
  /** aset lokal di public/, dipakai dengan ?local atau assetMode 'local' */
  localAssets?: Partial<ChromaScrubAssets>;
  assetMode?: 'remote' | 'local';
  /** nama variabel window untuk menimpa aset tanpa build ulang */
  globalOverride?: string;
  headSelector?: string;
  keyColor?: [number, number, number];
  jpegQuality?: number;
}

/**
 * Semua aset Shuyi ada di sini. Sekarang memakai cadangan (foto gelas asli
 * dari situs Shuyi yang sudah dipotong, daun SVG). Setelah aset Dreamina
 * jadi, cukup taruh filenya di public/assets/ dan ubah angka di bawah ini,
 * lihat README.md bagian "Aset Dreamina".
 */
export const assets = {
  /** foto gelas utama, latar transparan (prompt Dreamina no. 1 bisa menggantikan) */
  cupStill: '/assets/brand/cup.webp',
  /** perbandingan lebar:tinggi foto gelas di atas */
  cupAspect: 423 / 1001,

  /**
   * Gelas berputar 360 dari video Dreamina (prompt no. 2), dipotong jadi frame.
   * count 0 = belum ada, hero memakai gerak cadangan (miring + putar 3D kecil).
   */
  spinFrames: {
    pattern: '/assets/frames/{i}.webp',
    count: 0,
    start: 1,
    pad: 3,
    mobileStep: 2,
    /** 'lighten' kalau frame berlatar gelap #15110C, 'normal' kalau frame transparan */
    blend: 'normal' as 'normal' | 'lighten',
    /** geser/perbesar canvas supaya gelas di frame pas dengan foto diam */
    fit: { scale: 1, x: 0, y: 0 },
  },

  /**
   * PNG daun cincau dari Dreamina (prompt no. 4), latar transparan.
   * Kosong = daun SVG bawaan. Urutan: atas-tengah (menggantung), kanan-atas,
   * kiri-bawah, kanan-bawah, kiri-belakang (blur), kanan-belakang (blur).
   */
  leafImages: [] as string[],

  /** opsional: video loop daun + tetes (prompt no. 5). Kosong = tetes GSAP. */
  dripLoopVideo: '',

  /** potongan grass jelly + kacang merah untuk depan (prompt no. 3 bisa menggantikan) */
  jellyFront: '/assets/brand/dish.webp',
  peony: '/assets/brand/peony-line.webp',
  logoLight: '/assets/brand/logo-light.png',
  logoDark: '/assets/brand/logo-dark.png',
};

/** Lapisan gelas: batas potongan dalam piksel foto gelas (tinggi 1001) dan titik label. */
export const layers = [
  { n: '01', name: 'Grass jelly', zh: '仙草', from: 0, to: 228, anchor: [0.6, 0.08] },
  { n: '02', name: 'Grapes', from: 228, to: 372, anchor: [0.5, 0.33] },
  { n: '03', name: 'Coconut jelly', from: 372, to: 430, anchor: [0.62, 0.4] },
  { n: '04', name: 'Red beans', from: 430, to: 498, anchor: [0.78, 0.455] },
  { n: '05', name: 'Fresh milk tea', from: 498, to: 1001, anchor: [0.8, 0.74] },
] as const;

/** Isi dari shuyimalaysia.com.my (kalimat asli situs, tidak dikarang). */
export const site = {
  url: 'https://www.shuyimalaysia.com.my',
  signature:
    'A smooth and refreshing milk tea crafted with grass jelly and a mix of red beans, peanuts, grapes, pearls, and coconut jelly.',
  story:
    'SHUYI Grass Jelly & Tea, a leading Chinese freshly brewed tea beverage brand, has been deeply involved in the tea beverage industry for 19 years since 2007. With the foundation of Grass Jelly, it has achieved numerous accomplishments and become a benchmark brand in the tea beverage industry.',
  bestSellers: [
    { zh: '书亦烧仙草', en: 'Signature Grass Jelly Milk Tea', signature: true },
    { zh: '葡萄冻冻', en: 'Grape Jelly' },
    { zh: '山茶花鲜奶茶', en: 'Camellia Fresh Milk Tea' },
    { zh: '杨枝甘露', en: 'Mango Pomelo Sago' },
    { zh: '芋泥珍珠碎碎冰', en: 'Taro Pearl Crushed Ice' },
  ],
  categories: ['Grass Jelly', 'Fresh Fruit Tea', 'Fresh Milk Tea'],
  halal: {
    title: 'Halal Certification Event',
    date: '04.07.2026',
    text: 'A special milestone celebrating our journey towards quality, trust, and excellence.',
    href: 'https://www.shuyimalaysia.com.my/halalshuyimalaysia',
  },
  franchise: {
    text: 'Join one of the fastest-growing tea brands and bring Shuyi Grass Jelly & Tea to your community.',
    href: 'https://www.shuyimalaysia.com.my/franchiseshuyimalaysia',
  },
  company: 'YIASPIRE CATERING MANAGEMENT (MALAYSIA) SDN BHD',
  address: ['V03-06-07, Designer Office', 'Lingkaran SV, Sunway Velocity', 'Taman Maluri, 55100 Kuala Lumpur'],
  locationHref: 'https://www.shuyimalaysia.com.my/blank',
  instagramTag: '#shuyi_my',
};

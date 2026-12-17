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
    /** 'normal' kalau frame transparan, 'multiply' kalau frame berlatar putih/krem polos */
    blend: 'normal' as 'normal' | 'multiply' | 'lighten',
    /** geser/perbesar canvas supaya gelas di frame pas dengan foto diam */
    fit: { scale: 1, x: 0, y: 0 },
  },

  /**
   * Tampah bambu berisi daun cincau di bawah gelas (prompt Dreamina no. 3), PNG/WebP
   * transparan dengan perbandingan 1000:320. Kosong = tampah SVG bawaan.
   * trayFrontImage (opsional) = hanya daun yang menutupi kaki gelas, ukuran kanvas sama.
   */
  trayImage: '',
  trayFrontImage: '',

  /** pemandangan bukit cat air di mulut gelas (prompt no. 4), transparan, 300:230. Kosong = SVG. */
  mouthImage: '',

  /**
   * PNG daun cincau dari Dreamina (prompt no. 5), latar transparan. Kosong = daun SVG.
   * Hero cat air memakai urutan 0 (menggantung di atas gelas, tetes jatuh dari sini),
   * 4 (belakang tengah, diblur) dan 5 (belakang kanan, diblur). Urutan 1 sampai 3 tidak dipakai.
   */
  leafImages: [] as string[],

  /** opsional: video loop daun + tetes (prompt no. 6). Kosong = tetes GSAP. */
  dripLoopVideo: '',
  /** logo merah untuk latar krem (dibuat dari logo putih), logo putih untuk footer gelap */
  logoRed: '/assets/brand/logo-red.png',
  logoLight: '/assets/brand/logo-light.png',
};

/**
 * Lapisan gelas: batas potongan dalam piksel foto gelas (tinggi 1001) dan titik label.
 * Nama mengikuti isi yang terlihat di foto gelas. Isi gelas di gerai Indonesia belum dicek.
 */
export const layers = [
  { n: '01', name: 'Cincau', zh: '仙草', from: 0, to: 228, anchor: [0.6, 0.08] },
  { n: '02', name: 'Anggur', from: 228, to: 372, anchor: [0.5, 0.33] },
  { n: '03', name: 'Nata de coco', from: 372, to: 430, anchor: [0.62, 0.4] },
  { n: '04', name: 'Kacang merah', from: 430, to: 498, anchor: [0.78, 0.455] },
  { n: '05', name: 'Teh susu segar', from: 498, to: 1001, anchor: [0.8, 0.74] },
] as const;

/**
 * Isi versi Indonesia (docs/konsep/indonesia/perubahan-untuk-indonesia.md).
 * Menu dan harga dari artikel IDN Times 9 Mei 2026, bisa sudah berubah.
 * Kota gerai dari artikel yang sama. Cerita merek diterjemahkan dari situs resmi Shuyi.
 * Belum dipastikan, jadi tidak dipakai: alamat kantor, nama perusahaan, program kemitraan,
 * tanggal masuk Indonesia, halaman halal resmi.
 */
export const site = {
  signature: 'Teh susu yang lembut dan segar dengan cincau, kacang merah, anggur, nata de coco, dan topping berlapis.',
  priceFrom: 'Rp25.000',
  story:
    'SHUYI Grass Jelly & Tea adalah merek teh seduh segar asal Tiongkok yang sudah 19 tahun menekuni minuman teh sejak 2007. Berawal dari cincau, Shuyi tumbuh menjadi salah satu merek acuan di industri minuman teh.',
  // Foto produk: foto resmi Shuyi Malaysia (shuyimalaysia.com.my) yang jelas sama minumannya.
  // Menu tanpa `photo` tampil dengan kartu kosong "Foto menyusul" sampai fotonya ada.
  // Sumber tiap foto ada di README, bagian "Foto menu".
  bestSellers: [
    { name: 'Signature Grass Jelly Milk Tea', zh: '书亦烧仙草', price: 'Rp25.000 / Rp30.000', note: 'Cincau, teh susu dan topping', signature: true, photo: '/assets/menu/signature-grass-jelly-milk-tea.webp' },
    { name: 'Milk Grass Jelly', price: 'Rp28.000 / Rp33.000', note: 'Cincau dengan susu' },
    { name: 'Cheese Lava Boba Grass Jelly', price: 'Rp25.000', note: 'Cincau, boba dan keju' },
    { name: 'Grass Jelly Cool Cincau Tea', price: 'Rp20.000', note: 'Teh cincau dingin', photo: '/assets/menu/grass-jelly-cool-tea.webp' },
    { name: 'Camelia Fresh Milk Tea', zh: '山茶花鲜奶茶', price: 'Rp23.000 / Rp27.000', note: 'Teh susu segar', photo: '/assets/menu/camelia-fresh-milk-tea.webp' },
    { name: 'Creamy Mango Sago', price: 'Rp40.000', note: 'Mangga dan sagu' },
  ] as { name: string; zh?: string; price: string; note: string; signature?: boolean; photo?: string }[],
  priceNote: 'Harga dua ukuran. Topping tambahan Rp5.000. Harga bisa berbeda di tiap gerai.',
  categories: ['Cincau', 'Teh susu segar', 'Teh buah segar'],
  halal: {
    title: 'Halal untuk semua.',
    text: 'Shuyi Indonesia menyajikan cincau dan teh yang bisa dinikmati siapa saja.',
  },
  cities: ['Depok', 'Surabaya', 'Malang', 'Lombok', 'Makassar'],
  /** pencarian gerai di Google Maps (belum ada situs resmi Indonesia yang ditemukan) */
  locationHref: 'https://www.google.com/maps/search/?api=1&query=Shuyi+Grass+Jelly+Indonesia',
  instagram: { handle: '@shuyi.indonesia', href: 'https://www.instagram.com/shuyi.indonesia/' },
};

/**
 * Hero cat air (pilihan Alf 17 Des 2026, docs/konsep/indonesia/06-hero-cat-air-2-ide-baru.jpg).
 * Nama "SHUYI TEA BAR", "No. 1 World Grass Jelly & Tea", 19 tahun, dan 21 gerai baru sampai
 * Februari diambil dari Instagram @shuyi.indonesia seperti terlihat 17 Des 2026. Belum dicek
 * ke sumber resmi lain, jadi pastikan lagi sebelum tayang.
 */
export const hero = {
  brandSub: 'Tea Bar',
  kicker: 'No. 1 World Grass Jelly & Tea',
  title: ['Satu Rasa', 'Cincau,'],
  since: 'sejak 2007.',
  lead: 'Daun cincau dipetik, dimasak perlahan, lalu disajikan dengan teh susu dan topping berlapis.',
  vert: '一味仙草',
  seal: { n: '19', label: 'Tahun' },
  news: '21 gerai baru sampai Februari',
  newsCities: ['Jakarta', 'Bali', 'Surabaya', 'Makassar', 'Batam', 'Manado'],
};

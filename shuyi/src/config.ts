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
   * Gelas hero "segar": gelas miring melayang, 720x1256, isinya sekitar 71% tinggi frame,
   * jadi kotaknya lebih besar dari foto lama. Foto diam = frame pertama loop tetes (pose sama).
   */
  heroCup: { still: '/assets/drip/001.webp', aspect: 720 / 1256, height: '74vh', heightMobile: '48vh' },

  /**
   * Video intro (Gemini, 10 detik, 240 frame transparan 1280x720): tetes jatuh ke gelas, cairan
   * memercik, bahan beterbangan mengitari gelas lalu jatuh, gelas tenang lagi. Diputar SEKALI
   * otomatis saat halaman dibuka, lalu crossfade ke loop tetes. count 0 = tanpa intro.
   */
  spinFrames: {
    pattern: '/assets/frames/{i}.webp',
    count: 240,
    start: 1,
    pad: 3,
    mobileStep: 1,
    /** kecepatan putar intro, frame per detik */
    introFps: 24,
    /** 'normal' kalau frame transparan, 'multiply' kalau frame berlatar putih/krem polos */
    blend: 'normal' as 'normal' | 'multiply' | 'lighten',
    /**
     * geser/perbesar canvas intro supaya gelas di frame terakhir pas di atas gelas loop tetes
     * (video 16:9 di kotak 9:16: gelas Gemini x560-777 y178-583 -> gelas loop x140-613 y182-1074)
     */
    fit: { scale: 3.915, x: -6.42, y: -3.58 },
  },

  /**
   * Loop tetes Dreamina (4 detik, 98 frame transparan, bingkai sama dengan intro): satu tetes
   * masuk dari tepi atas bingkai, jatuh ke jelly, riak kecil. Frame pertama = terakhir = frames/001.
   * Diputar terus setelah intro selesai. count 0 = tanpa loop, tetes GSAP lama dipakai lagi.
   */
  loopFrames: { pattern: '/assets/drip/{i}.webp', count: 98, start: 1, pad: 3, mobileStep: 2, fps: 24 },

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
   * Hero memakai urutan 0 (leaves/3, menggantung dari tepi atas di atas gelas, tetes jatuh dari sini),
   * 4 (belakang tengah, diblur) dan 5 (belakang kanan, diblur). Urutan 1 sampai 3 tidak dipakai.
   */
  leafImages: ['/assets/leaves/3.webp', '', '', '', '/assets/leaves/1.webp', '/assets/leaves/2.webp'] as string[],

  /** true = tampil lagi: tampah bambu cat air, bukit di mulut gelas, panah "360° · gulir" */
  showTray: false,
  showMouth: false,
  showOrbit: false,

  /** titik label pada frame 001, pecahan kotak gelas (x lalu y). Hero memakai ini, bukan layers[].anchor */
  heroAnchors: {
    'Cincau': [0.58, 0.21],
    'Anggur': [0.5, 0.36],
    'Nata de coco': [0.6, 0.41],
    'Kacang merah': [0.55, 0.46],
    'Teh susu segar': [0.55, 0.65],
    surface: [0.55, 0.17],
    /** tempat tetes muncul di video loop (tepi atas bingkai); ujung daun gantung disejajarkan ke sini */
    dripOrigin: [0.59, 0.0],
  } as Record<string, [number, number]>,

  /**
   * Bahan melayang di tepi layar (jauh dari teks kiri dan gelas). x, y = posisi titik tengah,
   * w = lebar, rot = derajat, depth 0..1 = kekuatan parallax/gulir, blur dalam px,
   * front = true di atas gelas.
   */
  floaters: [
    /* belakang (di bawah gelas). Dua isian pertama tiap lapisan juga tampil di HP. */
    { src: '/assets/ingredients/jelly.webp', x: '42%', y: '84%', w: 'clamp(90px, 8.5vw, 150px)', rot: -12, depth: 0.8, blur: 0, front: false },
    { src: '/assets/leaves/2.webp', x: '96%', y: '92%', w: 'clamp(150px, 17vw, 300px)', rot: 160, depth: 0.4, blur: 2, front: false },
    { src: '/assets/ingredients/jelly.webp', x: '88%', y: '10%', w: 'clamp(70px, 6.5vw, 110px)', rot: 24, depth: 0.3, blur: 3, front: false },
    { src: '/assets/ingredients/toppings.webp', x: '90%', y: '82%', w: 'clamp(90px, 8vw, 140px)', rot: -18, depth: 0.5, blur: 0, front: false },
    /* daun gantung tipis di sepanjang tepi atas */
    { src: '/assets/leaves/1.webp', x: '27%', y: '1%', w: 'clamp(60px, 5.5vw, 100px)', rot: 10, depth: 0.25, blur: 2.5, front: false },
    { src: '/assets/leaves/2.webp', x: '41%', y: '3%', w: 'clamp(80px, 7vw, 130px)', rot: -8, depth: 0.3, blur: 1.5, front: false },
    { src: '/assets/leaves/1.webp', x: '58%', y: '0%', w: 'clamp(55px, 4.5vw, 85px)', rot: 6, depth: 0.2, blur: 3, front: false },
    /* rumpun sudut bawah, diputar supaya daun tumbuh ke atas */
    { src: '/assets/leaves/3.webp', x: '13%', y: '107%', w: 'clamp(110px, 10vw, 190px)', rot: 196, depth: 0.5, blur: 3, front: false },
    { src: '/assets/leaves/1.webp', x: '85%', y: '100%', w: 'clamp(120px, 11vw, 200px)', rot: 200, depth: 0.5, blur: 1, front: false },
    { src: '/assets/leaves/3.webp', x: '102%', y: '58%', w: 'clamp(110px, 10vw, 180px)', rot: 235, depth: 0.4, blur: 2.5, front: false },
    /* depan (di atas gelas) */
    { src: '/assets/ingredients/toppings.webp', x: '94%', y: '30%', w: 'clamp(100px, 10.5vw, 180px)', rot: 14, depth: 0.7, blur: 0, front: true },
    { src: '/assets/leaves/3.webp', x: '1%', y: '104%', w: 'clamp(120px, 12vw, 210px)', rot: 168, depth: 0.7, blur: 0, front: true },
    { src: '/assets/leaves/2.webp', x: '99%', y: '98%', w: 'clamp(150px, 15vw, 270px)', rot: 192, depth: 0.8, blur: 0, front: true },
    { src: '/assets/leaves/1.webp', x: '100%', y: '6%', w: 'clamp(90px, 9vw, 160px)', rot: -18, depth: 0.6, blur: 0, front: true },
  ] as { src: string; x: string; y: string; w: string; rot: number; depth: number; blur: number; front: boolean }[],

  /** percikan susu teh yang muncul saat tetes mengenai permukaan. Kosong = hanya riak SVG. */
  impactSplash: '',

  /** opsional, tidak dipakai lagi (diganti loopFrames). */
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

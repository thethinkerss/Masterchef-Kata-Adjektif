import {
  BasketDefinition,
  DskpNoteItem,
  Level1Item,
  Level2Item,
  Level3Question,
} from '../types/game';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_dapur_kata_1795968021901.jpg';

export const CHEF_MILESTONES = {
  BABAK_1: {
    stepNumber: 1,
    title: 'Cef Mengambil Pesanan Pelanggan',
    subtitle: 'Tahap 1 Selesai · Bahan Masakan Terkumpul',
    image: '/src/assets/images/chef_take_order_1795968022266.jpg',
    imageAlt: 'Cef sedang mengambil pesanan daripada pelanggan di meja makan',
    chefDialogue:
      'Syabas! Semua bahan masakan telah berjaya dipadankan dengan kata adjektif yang tepat. Sekarang saya sedang mengambil pesanan istimewa daripada pelanggan di meja makan.',
    orderTicketTitle: 'Tiket Pesanan Meja',
    orderItems: [
      'Nasi Lemak Daun Pandan Harum',
      'Ayam Goreng Keropok Rangup',
      'Sambal Cili Padi Pedas & Limau Nipis Masam',
    ],
    learningNoteTitle: 'Nota Tahap 1: Menentukan Kata Adjektif',
    learningNoteSummary:
      'Dalam Tahap 1, murid dapat menentukan kata adjektif yang menerangkan sifat atau keadaan sesuatu kata nama (bahan masakan) dengan tepat.',
    learningPoints: [
      {
        heading: '1. Kenal Pasti Sifat Kata Nama & Uji dengan Kata Penguat',
        words: ['Pedas', 'Manis', 'Masam', 'Pahit', 'Masin'],
        description:
          'Murid menentukan kata adjektif dengan melihat perkataan yang menerangkan sifat bahan masakan dan mengujinya bersama kata penguat seperti sangat, amat, atau sungguh.',
        example:
          'Cili padi (kata nama) bersifat sangat pedas; gula Melaka pula amat manis.',
      },
      {
        heading: '2. Tentukan Melalui Kesan Pancaindera',
        words: ['Harum', 'Rangup', 'Panas'],
        description:
          'Kata adjektif juga dapat ditentukan melalui deria rasa, bau, sentuh, pandang, atau dengar, berbeza daripada kata nama dan kata kerja.',
        example:
          'Daun pandan berbau harum (deria bau) dan keropok lekor goreng terasa rangup (deria sentuh).',
      },
    ],
    nextButtonLabel: 'Teruskan ke Tahap 2',
  },
  BABAK_2: {
    stepNumber: 2,
    title: 'Cef Menyediakan Makanan di Dapur',
    subtitle: 'Tahap 2 Selesai · Kata Adjektif Terasing Kemas',
    image: '/src/assets/images/chef_cook_kitchen_1795968023290.jpg',
    imageAlt: 'Cef sedang memasak dan menyediakan hidangan di dapur yang bersih',
    chefDialogue:
      'Tahniah! Semua kata adjektif warna, bentuk, perasaan, dan waktu telah dikelaskan ke dalam bakul yang betul. Dapur kini mula berasap harum — saya sedang menyediakan hidangan untuk pelanggan!',
    orderTicketTitle: 'Status Penyediaan Dapur',
    orderItems: [
      'Menumis sambal merah yang menyelerakan',
      'Membentuk kuih tradisional yang bulat dan sekata',
      'Menghias hidangan baharu sebelum dihidangkan',
    ],
    learningNoteTitle: 'Nota Tahap 2: Mengelaskan Kata Adjektif Mengikut Jenis',
    learningNoteSummary:
      'Dalam Tahap 2, murid telah mengelaskan kata adjektif mengikut empat jenis utama iaitu Warna, Bentuk, Perasaan, dan Waktu.',
    learningPoints: [
      {
        heading: '1. Kata Adjektif Warna',
        words: ['Merah', 'Kuning', 'Hijau'],
        description:
          'Perkataan yang memberi pengertian unsur warna sebagai penerang kepada kata nama.',
        example:
          'Kuah ayam masak merah itu dihidangkan bersama ulam hijau yang segar.',
      },
      {
        heading: '2. Kata Adjektif Bentuk',
        words: ['Bulat', 'Bujur', 'Leper'],
        description:
          'Perkataan yang menerangkan rupa bentuk atau ciri geometri sesuatu benda.',
        example:
          'Kuih onde-onde berbentuk bulat disusun di atas pinggan bujur.',
      },
      {
        heading: '3. Kata Adjektif Perasaan',
        words: ['Gembira', 'Terharu', 'Kecewa'],
        description:
          'Perkataan yang menyatakan konsep rasa hati atau emosi manusia sebagai penerang.',
        example:
          'Pelanggan berasa gembira dan cef berasa terharu menerima pujian.',
      },
      {
        heading: '4. Kata Adjektif Waktu',
        words: ['Baharu', 'Awal', 'Silam'],
        description:
          'Perkataan yang membawa pengertian konsep masa sebagai penerang kata nama.',
        example:
          'Cef mencipta resipi baharu pada awal pagi mengikut tradisi zaman silam.',
      },
    ],
    nextButtonLabel: 'Teruskan ke Tahap 3',
  },
  BABAK_3: {
    stepNumber: 3,
    title: 'Cef Menghantar Pesanan Kepada Pelanggan',
    subtitle: 'Tahap 3 Selesai · Misi Dapur Kata Berjaya',
    image: '/src/assets/images/chef_serve_customer_1795968023249.jpg',
    imageAlt: 'Cef menghantar hidangan yang lazat kepada pelanggan yang gembira',
    chefDialogue:
      'Cemerlang! Anda berjaya melengkapkan kesemua ayat dengan kata adjektif Bahasa Melayu Tingkatan 1 yang tepat. Hidangan telah selamat dihantar dan pelanggan sangat berpuas hati!',
    orderTicketTitle: 'Maklum Balas Pelanggan',
    orderItems: [
      'Hidangan diterima dalam keadaan panas dan segar',
      'Rasa masakan amat seimbang dan menepati cita rasa',
      'Penghantaran meja diselesaikan dengan cemerlang',
    ],
    learningNoteTitle: 'Nota Tahap 3: Mengaplikasikan Kata Adjektif dalam Ayat',
    learningNoteSummary:
      'Dalam Tahap 3, murid telah mengaplikasikan kata adjektif yang tepat ke dalam ayat Bahasa Melayu baku mengikut konteks makna, jenis kata adjektif, dan binaan frasa yang gramatis.',
    learningPoints: [
      {
        heading: '1. Memilih Kata Adjektif Mengikut Konteks Ayat',
        words: ['harum', 'bulat', 'silam'],
        description:
          'Murid mengaplikasikan kata adjektif pancaindera, bentuk, warna, perasaan, atau waktu yang berpadanan dengan kata nama dan maksud ayat.',
        example:
          'Daun pandan menjadikan nasi lemak berbau harum; biskut di dalam balang itu berbentuk bulat.',
      },
      {
        heading: '2. Mengaplikasikan Kata Adjektif bersama Kata Penguat',
        words: ['sungguh merah', 'sangat gembira', 'amat masam'],
        description:
          'Dalam binaan ayat lengkap, kata adjektif boleh digabungkan dengan kata penguat seperti amat, sangat, dan sungguh untuk menegaskan maksud.',
        example:
          'Isi buah tembikai itu kelihatan sungguh merah dan ahli keluarga kami berasa sangat gembira.',
      },
    ],
    nextButtonLabel: 'Main Semula Permainan',
  },
} as const;

export const LEVEL_1_ITEMS: Level1Item[] = [
  {
    id: 'cili_padi',
    name: 'Cili Padi Merah',
    subtitle: 'Bahan tumisan sambal',
    adjective: 'Pedas',
    categoryLabel: 'Pancaindera Rasa',
    explanation: 'Cili padi menghasilkan rasa pedas pada masakan seperti sambal dan rendang.',
  },
  {
    id: 'gula_melaka',
    name: 'Gula Melaka',
    subtitle: 'Pemanis tradisional',
    adjective: 'Manis',
    categoryLabel: 'Pancaindera Rasa',
    explanation: 'Gula Melaka memberikan rasa manis berlemak dalam kuih-muih tradisional.',
  },
  {
    id: 'limau_nipis',
    name: 'Limau Nipis',
    subtitle: 'Perahan segar',
    adjective: 'Masam',
    categoryLabel: 'Pancaindera Rasa',
    explanation: 'Jus limau nipis bersifat masam dan menyegarkan kuah mi atau ikan bakar.',
  },
  {
    id: 'peria_katak',
    name: 'Peria Katak',
    subtitle: 'Sayuran berkhasiat',
    adjective: 'Pahit',
    categoryLabel: 'Pancaindera Rasa',
    explanation: 'Peria katak terkenal dengan rasa pahit semula jadi yang baik untuk kesihatan.',
  },
  {
    id: 'garam_bukit',
    name: 'Garam Bukit',
    subtitle: 'Perasa asas dapur',
    adjective: 'Masin',
    categoryLabel: 'Pancaindera Rasa',
    explanation: 'Garam menambahkan rasa masin yang secukupnya dalam setiap gulai dan sup.',
  },
  {
    id: 'daun_pandan',
    name: 'Daun Pandan',
    subtitle: 'Pewangi semula jadi',
    adjective: 'Harum',
    categoryLabel: 'Pancaindera Bau',
    explanation: 'Daun pandan mengeluarkan bau yang harum apabila ditanak bersama nasi lemak.',
  },
  {
    id: 'keropok_lekor',
    name: 'Keropok Lekor Goreng',
    subtitle: 'Sajian petang rangup',
    adjective: 'Rangup',
    categoryLabel: 'Pancaindera Sentuh',
    explanation: 'Keropok lekor yang digoreng garing mempunyai tekstur luar yang rangup.',
  },
  {
    id: 'sup_ayam',
    name: 'Sup Ayam Berempah',
    subtitle: 'Baru diangkat dari dapur',
    adjective: 'Panas',
    categoryLabel: 'Pancaindera Sentuh',
    explanation: 'Sup ayam yang baru mendidih berkeadaan panas dan sesuai dihirup perlahan-lahan.',
  },
];

export const LEVEL_2_BASKETS: BasketDefinition[] = [
  {
    id: 'bentuk',
    title: 'Kata Adjektif Bentuk',
    shortDesc: 'Menjelaskan rupa bentuk sesuatu benda atau objek.',
    accentBg: 'bg-sky-50',
    accentBorder: 'border-sky-300',
    accentText: 'text-sky-900',
  },
  {
    id: 'warna',
    title: 'Kata Adjektif Warna',
    shortDesc: 'Menjelaskan unsur warna sebagai penerang kata nama.',
    accentBg: 'bg-amber-50',
    accentBorder: 'border-amber-300',
    accentText: 'text-amber-900',
  },
  {
    id: 'perasaan',
    title: 'Kata Adjektif Perasaan',
    shortDesc: 'Menyatakan konsep rasa hati atau emosi manusia.',
    accentBg: 'bg-rose-50',
    accentBorder: 'border-rose-300',
    accentText: 'text-rose-900',
  },
  {
    id: 'waktu',
    title: 'Kata Adjektif Waktu',
    shortDesc: 'Membawa pengertian konsep masa sebagai penerang.',
    accentBg: 'bg-emerald-50',
    accentBorder: 'border-emerald-300',
    accentText: 'text-emerald-900',
  },
];

export const LEVEL_2_ITEMS: Level2Item[] = [
  {
    id: 'l2_bulat',
    word: 'Bulat',
    basket: 'bentuk',
    sampleSentence: 'Kuih onde-onde itu digentel sehingga berbentuk bulat.',
  },
  {
    id: 'l2_bujur',
    word: 'Bujur',
    basket: 'bentuk',
    sampleSentence: 'Pinggan bujur digunakan untuk menghidangkan ikan siakap stim.',
  },
  {
    id: 'l2_leper',
    word: 'Leper',
    basket: 'bentuk',
    sampleSentence: 'Doh roti canai ditebar sehingga menjadi leper di atas papan.',
  },
  {
    id: 'l2_merah',
    word: 'Merah',
    basket: 'warna',
    sampleSentence: 'Kuah ayam masak merah itu kelihatan sungguh menyelerakan.',
  },
  {
    id: 'l2_kuning',
    word: 'Kuning',
    basket: 'warna',
    sampleSentence: 'Serbuk kunyit menjadikan nasi beriani berwarna kuning keemasan.',
  },
  {
    id: 'l2_hijau',
    word: 'Hijau',
    basket: 'warna',
    sampleSentence: 'Patin tempoyak dihidangkan bersama ulam-ulaman hijau yang segar.',
  },
  {
    id: 'l2_gembira',
    word: 'Gembira',
    basket: 'perasaan',
    sampleSentence: 'Pelanggan berasa gembira menikmati juadah makan tengah hari.',
  },
  {
    id: 'l2_terharu',
    word: 'Terharu',
    basket: 'perasaan',
    sampleSentence: 'Cef berasa terharu menerima pujian ikhlas daripada para tetamu.',
  },
  {
    id: 'l2_kecewa',
    word: 'Kecewa',
    basket: 'perasaan',
    sampleSentence: 'Adik berasa agak kecewa kerana kek cawan coklat sudah habis dijual.',
  },
  {
    id: 'l2_baharu',
    word: 'Baharu',
    basket: 'waktu',
    sampleSentence: 'Restoran ini memperkenalkan resipi mi rebus baharu pada bulan ini.',
  },
  {
    id: 'l2_awal',
    word: 'Awal',
    basket: 'waktu',
    sampleSentence: 'Pembantu dapur tiba pada waktu awal pagi untuk menyiang ikan.',
  },
  {
    id: 'l2_silam',
    word: 'Silam',
    basket: 'waktu',
    sampleSentence: 'Resipi warisan zaman silam itu masih diamalkan hingga hari ini.',
  },
];

export const LEVEL_3_QUESTIONS: Level3Question[] = [
  {
    id: 'q1',
    beforeBlank: 'Ibu memasukkan beberapa helai daun pandan supaya nasi lemak yang ditanak berbau',
    afterBlank: '.',
    primaryAnswer: 'harum',
    acceptedAnswers: ['harum', 'wangi'],
    categoryHint: 'Kata Adjektif Pancaindera (Bau)',
    meaningClue: 'Bau yang sedap dan menyegarkan hidung.',
    explanation: '"Harum" (atau "wangi") ialah kata adjektif pancaindera bau yang tepat untuk menerangkan bau daun pandan.',
  },
  {
    id: 'q2',
    beforeBlank: 'Isi buah tembikai yang sudah masak ranum itu kelihatan sungguh',
    afterBlank: 'apabila dibelah oleh ayah.',
    primaryAnswer: 'merah',
    acceptedAnswers: ['merah'],
    categoryHint: 'Kata Adjektif Warna',
    meaningClue: 'Warna terang seperti cili masak atau buah delima.',
    explanation: '"Merah" ialah kata adjektif warna yang menggambarkan rupa isi buah tembikai yang masak.',
  },
  {
    id: 'q3',
    beforeBlank: 'Biskut tradisional yang disusun kemas di dalam balang kaca itu berbentuk',
    afterBlank: 'seperti duit syiling.',
    primaryAnswer: 'bulat',
    acceptedAnswers: ['bulat', 'bundar'],
    categoryHint: 'Kata Adjektif Bentuk',
    meaningClue: 'Bentuk melengkung sekata seperti roda atau bola.',
    explanation: '"Bulat" ialah kata adjektif bentuk yang sesuai untuk merujuk rupa bentuk seperti duit syiling.',
  },
  {
    id: 'q4',
    beforeBlank: 'Pada zaman',
    afterBlank: ', masyarakat kampung memasak rendang menggunakan periuk tanah liat dan kayu api.',
    primaryAnswer: 'silam',
    acceptedAnswers: ['silam', 'lampau', 'dahulu', 'lama'],
    categoryHint: 'Kata Adjektif Waktu',
    meaningClue: 'Merujuk masa yang telah lama berlalu.',
    explanation: '"Silam" (atau "lampau" / "dahulu") ialah kata adjektif waktu yang merujuk masa yang sudah berlalu.',
  },
  {
    id: 'q5',
    beforeBlank: 'Ahli keluarga kami berasa sangat',
    afterBlank: 'kerana dapat berkumpul dan menikmati hidangan malam bersama-sama.',
    primaryAnswer: 'gembira',
    acceptedAnswers: ['gembira', 'riang', 'seronok', 'bahagia'],
    categoryHint: 'Kata Adjektif Perasaan',
    meaningClue: 'Perasaan suka hati dan ceria.',
    explanation: '"Gembira" ialah kata adjektif perasaan yang menunjukkan suasana hati yang ceria.',
  },
  {
    id: 'q6',
    beforeBlank: 'Perahan air limau nipis yang belum dicampur gula itu terasa amat',
    afterBlank: 'di lidah.',
    primaryAnswer: 'masam',
    acceptedAnswers: ['masam'],
    categoryHint: 'Kata Adjektif Pancaindera (Rasa)',
    meaningClue: 'Rasa semula jadi buah limau atau asam jawa.',
    explanation: '"Masam" ialah kata adjektif pancaindera rasa yang menerangkan sifat air limau nipis.',
  },
];

export const DSKP_NOTES: DskpNoteItem[] = [
  {
    type: '1. Kata Adjektif Sifatan / Keadaan',
    definition: 'Perkataan yang memberi pengertian sifatan atau keadaan sesuatu kata nama.',
    examples: ['baik', 'cerdik', 'berani', 'segar', 'rajin', 'sihat'],
    sampleSentence: 'Cef yang rajin itu memilih sayur-sayuran yang segar.',
  },
  {
    type: '2. Kata Adjektif Warna',
    definition: 'Perkataan yang membawa pengertian warna sebagai unsur keterangan.',
    examples: ['merah', 'kuning', 'hijau', 'biru', 'putih', 'ungu'],
    sampleSentence: 'Sambal tumis berwarna merah itu sungguh membuka selera.',
  },
  {
    type: '3. Kata Adjektif Ukuran',
    definition: 'Perkataan yang menerangkan saiz atau dimensi sesuatu benda.',
    examples: ['panjang', 'pendek', 'besar', 'kecil', 'tebal', 'nipis'],
    sampleSentence: 'Tukang masak menggunakan kuali besar untuk memasak gulai.',
  },
  {
    type: '4. Kata Adjektif Bentuk',
    definition: 'Perkataan yang memberi pengertian rupa bentuk sesuatu objek.',
    examples: ['bulat', 'bujur', 'leper', 'lonjong', 'lurus', 'bengkok'],
    sampleSentence: 'Kuih karipap disusun rapi di atas pinggan bujur.',
  },
  {
    type: '5. Kata Adjektif Waktu',
    definition: 'Perkataan yang membawa pengertian konsep masa sebagai penerang.',
    examples: ['baharu', 'lama', 'awal', 'lewat', 'silam', 'segera'],
    sampleSentence: 'Pekerja restoran tiba awal untuk menyediakan bahan mentah.',
  },
  {
    type: '6. Kata Adjektif Jarak',
    definition: 'Perkataan yang menyatakan ruang antara dua benda atau tempat.',
    examples: ['jauh', 'dekat', 'hampir', 'nyaris'],
    sampleSentence: 'Pasar tani terletak tidak jauh dari sekolah menengah kami.',
  },
  {
    type: '7. Kata Adjektif Cara',
    definition: 'Perkataan yang menerangkan kelakuan atau ragam sesuatu perbuatan.',
    examples: ['cepat', 'pantas', 'perlahan', 'cermat', 'lincah'],
    sampleSentence: 'Cef menghiris bawang dengan cermat supaya sekata.',
  },
  {
    type: '8. Kata Adjektif Perasaan',
    definition: 'Perkataan yang membawa pengertian konsep rasa hati atau emosi.',
    examples: ['gembira', 'terharu', 'kecewa', 'takut', 'rindu', 'sayang'],
    sampleSentence: 'Pelanggan berasa gembira melihat hidangan yang cantik.',
  },
  {
    type: '9. Kata Adjektif Pancaindera',
    definition: 'Perkataan yang melibatkan lima deria: rasa, pandang, dengar, bau, dan sentuh.',
    examples: ['pedas', 'manis', 'masam', 'harum', 'rangup', 'merdu'],
    sampleSentence: 'Sup ayam panas itu berbau harum kerana ditambah daun sup.',
  },
];

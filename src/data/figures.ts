/**
 * Tokoh-tokoh dalam Peristiwa Rengasdengklok (layar akhir: galeri tokoh).
 * `wiki` = judul artikel Wikipedia bahasa Indonesia, dipakai untuk mengambil foto asli tokoh
 * (gambar ringkasan artikel dari Wikimedia Commons). Foto lokal di public/foto-asli/<id>.jpg diutamakan bila ada.
 */
export interface Figure {
  /** ID tokoh (sama dengan ID potret/model). */
  id: string;
  name: string;
  /** Tahun hidup. */
  life: string;
  role: string;
  /** Biografi singkat (2–4 kalimat). */
  bio: string;
  /** Peran tokoh dalam cerita game ini. */
  inStory: string;
  wiki?: string;
}

export const FIGURES: Figure[] = [
  {
    id: 'soekarno',
    name: 'Soekarno',
    life: '1901–1970',
    role: 'Golongan Tua · Ketua PPKI · Proklamator',
    bio: 'Lahir di Surabaya, insinyur lulusan Technische Hoogeschool Bandung, dan pemimpin pergerakan nasional sejak 1920-an. Ia beberapa kali dipenjara dan dibuang oleh pemerintah kolonial Belanda. Setelah Proklamasi, ia menjadi Presiden pertama Republik Indonesia.',
    inStory: 'Didesak pemuda di Pegangsaan 56, dibawa ke Rengasdengklok, lalu membacakan Proklamasi pada 17 Agustus 1945.',
    wiki: 'Soekarno',
  },
  {
    id: 'hatta',
    name: 'Mohammad Hatta',
    life: '1902–1980',
    role: 'Golongan Tua · Wakil Ketua PPKI · Proklamator',
    bio: 'Lahir di Bukittinggi, Sumatra Barat. Ia belajar ekonomi di Rotterdam, Belanda, dan aktif di Perhimpunan Indonesia. Hatta dikenal tenang, teliti, dan gemar membaca. Ia menjadi Wakil Presiden pertama Indonesia.',
    inStory: 'Menyumbang kalimat kedua naskah Proklamasi dan ikut menandatanganinya atas nama bangsa Indonesia.',
    wiki: 'Mohammad_Hatta',
  },
  {
    id: 'sjahrir',
    name: 'Sutan Sjahrir',
    life: '1909–1966',
    role: 'Tokoh pergerakan bawah tanah',
    bio: 'Lahir di Padang Panjang, Sumatra Barat. Selama pendudukan Jepang ia menolak bekerja sama dan memimpin jaringan bawah tanah yang diam-diam mendengarkan radio luar negeri. Pada November 1945 ia menjadi Perdana Menteri pertama Indonesia.',
    inStory: 'Mengetahui kabar kekalahan Jepang dari siaran radio luar negeri dan mendorong pemuda agar kemerdekaan tidak menunggu Jepang.',
    wiki: 'Sutan_Syahrir',
  },
  {
    id: 'sukarni',
    name: 'Sukarni',
    life: '1916–1971',
    role: 'Golongan Muda · Asrama Menteng 31',
    bio: 'Lahir di Blitar, Jawa Timur. Sejak muda ia aktif di organisasi pemuda dan pernah diburu pemerintah kolonial. Ia salah satu pemimpin pemuda Menteng 31 yang paling keras mendesak proklamasi segera.',
    inStory: 'Ikut membawa Soekarno–Hatta ke Rengasdengklok dan mengusulkan agar naskah cukup ditandatangani Soekarno–Hatta.',
    wiki: 'Sukarni',
  },
  {
    id: 'chaerul',
    name: 'Chaerul Saleh',
    life: '1916–1967',
    role: 'Golongan Muda · Pemimpin rapat pemuda',
    bio: 'Lahir di Sawahlunto, Sumatra Barat. Ia tokoh pemuda yang berani dan dikenal berapi-api. Setelah merdeka ia memegang beberapa jabatan penting, antara lain Wakil Perdana Menteri dan Ketua MPRS.',
    inStory: 'Memimpin rapat pemuda di Lembaga Bakteriologi pada 15 Agustus 1945 malam.',
    wiki: 'Chaerul_Saleh',
  },
  {
    id: 'wikana',
    name: 'Wikana',
    life: '1914–1966',
    role: 'Golongan Muda',
    bio: 'Lahir di Sumedang, Jawa Barat. Ia aktif di gerakan pemuda dan dekat dengan Laksamana Maeda lewat kantor penghubung Angkatan Laut Jepang. Setelah merdeka ia sempat menjadi Menteri Negara Urusan Pemuda.',
    inStory: 'Bersama Darwis menyampaikan desakan pemuda kepada Soekarno, lalu berunding dengan Soebardjo.',
    wiki: 'Wikana',
  },
  {
    id: 'darwis',
    name: 'Darwis',
    life: '—',
    role: 'Golongan Muda',
    bio: 'Salah seorang pemuda pergerakan di Jakarta. Namanya tercatat sebagai utusan yang menemani Wikana membawa keputusan rapat pemuda ke rumah Soekarno. Riwayat hidupnya tidak banyak dicatat dalam buku sejarah.',
    inStory: 'Menemani Wikana di Pegangsaan Timur 56 pada malam 15 Agustus 1945.',
  },
  {
    id: 'singgih',
    name: 'Shodancho Singgih',
    life: '—',
    role: 'Komandan peleton PETA',
    bio: 'Perwira PETA (Pembela Tanah Air), pasukan bentukan Jepang yang diisi pemuda Indonesia. Ia bersimpati pada golongan muda dan memimpin pengawalan ke Rengasdengklok.',
    inStory: 'Mengawal rombongan ke Rengasdengklok dan berbicara berdua dengan Soekarno di sana.',
  },
  {
    id: 'soebardjo',
    name: 'Achmad Soebardjo',
    life: '1896–1978',
    role: 'Golongan Tua · Anggota PPKI',
    bio: 'Lahir di Karawang, Jawa Barat. Ia ahli hukum lulusan Universitas Leiden dan aktif di Perhimpunan Indonesia bersama Hatta. Ia dekat dengan Laksamana Maeda. Setelah merdeka ia menjadi Menteri Luar Negeri pertama Indonesia.',
    inStory: 'Berunding dengan pemuda, menjemput Soekarno–Hatta, dan menjamin Proklamasi dengan nyawanya.',
    wiki: 'Achmad_Soebardjo',
  },
  {
    id: 'fatmawati',
    name: 'Fatmawati',
    life: '1923–1980',
    role: 'Istri Soekarno · Penjahit bendera pusaka',
    bio: 'Lahir di Bengkulu. Ia menjahit sendiri bendera Merah Putih yang dikibarkan pada 17 Agustus 1945, yang kini dikenal sebagai Bendera Pusaka. Ia menjadi Ibu Negara pertama Indonesia.',
    inStory: 'Ikut ke Rengasdengklok bersama bayinya, Guntur, dan menyiapkan bendera untuk upacara.',
    wiki: 'Fatmawati',
  },
  {
    id: 'djiaw',
    name: 'Djiauw Kie Siong',
    life: '1880–1964',
    role: 'Petani di Rengasdengklok',
    bio: 'Petani keturunan Tionghoa yang tinggal di tepi Sungai Citarum, Rengasdengklok. Ia merelakan rumahnya dipakai Soekarno, Hatta, dan keluarga, sementara keluarganya pindah sementara. Rumahnya kini menjadi Rumah Sejarah Rengasdengklok.',
    inStory: 'Meminjamkan rumahnya untuk rombongan pada 16 Agustus 1945.',
    wiki: 'Djiaw_Kie_Siong',
  },
  {
    id: 'subeno',
    name: 'Cudanco Subeno',
    life: '—',
    role: 'Komandan kompi PETA Rengasdengklok',
    bio: 'Perwira PETA yang memimpin pasukan di Rengasdengklok. Para pemuda dan prajurit PETA di sana baru mau melepas Soekarno–Hatta setelah ada jaminan yang meyakinkan.',
    inStory: 'Menerima jaminan Achmad Soebardjo sebelum rombongan kembali ke Jakarta.',
  },
  {
    id: 'sudiro',
    name: 'Sudiro',
    life: '1911–1992',
    role: 'Sekretaris Achmad Soebardjo',
    bio: 'Pejuang pergerakan yang menjadi sekretaris Soebardjo pada masa itu. Kelak ia menjabat Wali Kota Jakarta.',
    inStory: 'Menemani Soebardjo ke Rengasdengklok.',
    wiki: 'Sudiro',
  },
  {
    id: 'maeda',
    name: 'Laksamana Muda Tadashi Maeda',
    life: '1898–1977',
    role: 'Perwira Angkatan Laut Jepang',
    bio: 'Kepala kantor penghubung Angkatan Laut Jepang di Jakarta. Ia bersimpati pada kemerdekaan Indonesia dan meminjamkan rumahnya di Jalan Imam Bonjol 1 untuk merumuskan naskah Proklamasi. Rumah itu kini Museum Perumusan Naskah Proklamasi.',
    inStory: 'Menawarkan rumahnya yang aman setelah Hotel Des Indes menolak rapat malam.',
    wiki: 'Tadashi_Maeda',
  },
  {
    id: 'nishimura',
    name: 'Mayjen Otoshi Nishimura',
    life: '1889–1956',
    role: 'Pejabat tinggi tentara Jepang',
    bio: 'Kepala bagian pemerintahan umum tentara Jepang di Jawa. Setelah Jepang menyerah, ia diperintahkan Sekutu menjaga keadaan tetap seperti semula, sehingga ia melarang rapat untuk proklamasi.',
    inStory: 'Melarang PPKI memproklamasikan kemerdekaan pada malam 16 Agustus 1945.',
  },
  {
    id: 'sayuti',
    name: 'Sayuti Melik',
    life: '1908–1989',
    role: 'Wartawan · Pengetik naskah Proklamasi',
    bio: 'Lahir di Sleman, Yogyakarta. Ia wartawan pergerakan yang beberapa kali dipenjara karena tulisannya. Suaminya S.K. Trimurti. Ia mengetik naskah Proklamasi dengan beberapa perubahan yang disetujui Soekarno–Hatta.',
    inStory: 'Mengetik naskah Proklamasi menjelang subuh 17 Agustus 1945 di rumah Maeda.',
    wiki: 'Sayuti_Melik',
  },
  {
    id: 'diah',
    name: 'B.M. Diah',
    life: '1917–1996',
    role: 'Wartawan',
    bio: 'Burhanuddin Mohammad Diah lahir di Kutaraja (Banda Aceh). Ia wartawan yang kemudian mendirikan surat kabar Merdeka dan menjadi Menteri Penerangan.',
    inStory: 'Memungut konsep naskah tulisan tangan Soekarno yang hampir dibuang dan menyimpannya.',
    wiki: 'Burhanuddin_Mohammad_Diah',
  },
  {
    id: 'trimurti',
    name: 'S.K. Trimurti',
    life: '1912–2008',
    role: 'Wartawan · Pejuang perempuan',
    bio: 'Lahir di Boyolali. Ia wartawan dan guru yang beberapa kali dipenjara karena melawan penjajah. Setelah merdeka ia menjadi Menteri Perburuhan pertama Indonesia.',
    inStory: 'Diminta mengibarkan bendera, tetapi mempersilakan seorang prajurit yang melakukannya.',
    wiki: 'Soerastri_Karma_Trimurti',
  },
  {
    id: 'latief',
    name: 'Latief Hendraningrat',
    life: '1911–1983',
    role: 'Sudanco PETA · Pengibar bendera',
    bio: 'Perwira PETA yang bertugas menjaga keamanan upacara di Pegangsaan Timur 56. Bersama Suhud, ia mengibarkan bendera Merah Putih seusai pembacaan Proklamasi.',
    inStory: 'Mengibarkan bendera pada 17 Agustus 1945 pukul 10.00.',
    wiki: 'Abdul_Latief_Hendraningrat',
  },
  {
    id: 'suhud',
    name: 'Suhud',
    life: '—',
    role: 'Anggota Barisan Pelopor',
    bio: 'Pemuda anggota Barisan Pelopor yang membantu persiapan upacara, termasuk menyiapkan tiang bendera dari bambu.',
    inStory: 'Membantu Latief mengibarkan bendera Merah Putih.',
  },
  {
    id: 'wilopo',
    name: 'Wilopo',
    life: '—',
    role: 'Panitia · Pengeras suara',
    bio: 'Anggota panitia upacara Proklamasi. Pagi 17 Agustus 1945, umurnya sekitar 35 tahun, ia dan Nyonoprawoto meminjam mikrofon dan pengeras suara dari Gunawan, pemilik toko radio di Salemba. Karena mikrofonnya habis disewa, Gunawan merakit mikrofon dari bahan sederhana.',
    inStory: 'Menyerahkan mikrofon untuk upacara.',
  },
  {
    id: 'mendur',
    name: 'Frans Mendur',
    life: '1913–1971',
    role: 'Fotografer',
    bio: 'Lahir di Kawangkoan, Minahasa. Fotografer kantor berita yang mengabadikan pembacaan Proklamasi dan pengibaran bendera. Foto-fotonya disembunyikan dari tentara Jepang dan menjadi dokumentasi terpenting hari itu.',
    inStory: 'Memotret detik-detik Proklamasi di Pegangsaan Timur 56.',
    wiki: 'Frans_Mendur',
  },
];

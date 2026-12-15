import { withCharacterModel } from '../characterModels';
import type { CharacterLook, CutsceneStep, HistoricalEvent, NPCDef, PlaceCard } from '../types';
import { MAP_POINTS } from '../mapPoints';

/* Palet tokoh ikonik bergaya Cute Blocky Chibi (dipakai bila model .glb belum ada) */
const LOOK = {
  raka: { shirt: '#F7F5EF', pants: '#B3261E', hat: 'none', scale: 0.82 } satisfies CharacterLook,
  pemuda: { shirt: '#EFE8D8', pants: '#4E433A', hat: 'headband' } satisfies CharacterLook,
  peta: { shirt: '#5E6B45', pants: '#4B5538', hat: 'peta_cap', hatColor: '#5E6B45' } satisfies CharacterLook,
  diah: { shirt: '#E5DAC4', pants: '#3E3630', hat: 'blangkon', hatColor: '#6E4E34', accessory: 'tie' } satisfies CharacterLook,
  sayuti: { shirt: '#D2C8B2', pants: '#463F38', hat: 'none', accessory: 'glasses' } satisfies CharacterLook,
  soekarno: { shirt: '#F4EFE4', pants: '#E6DFCE', hat: 'peci', hatColor: '#221E1B', accessory: 'glasses_tie' } satisfies CharacterLook,
  hatta: { shirt: '#DCD2BC', pants: '#6A5E4E', hat: 'peci', hatColor: '#221E1B', accessory: 'glasses_tie' } satisfies CharacterLook,
  soebardjo: { shirt: '#5A463B', pants: '#3E332C', hat: 'peci', hatColor: '#221E1B', accessory: 'tie' } satisfies CharacterLook,
  fatmawati: { shirt: '#E8DCC6', pants: '#6A4E3B', hat: 'kerudung', hatColor: '#F3EBD8' } satisfies CharacterLook,
  sukarni: { shirt: '#D0C1A4', pants: '#4A433B', hat: 'headband' } satisfies CharacterLook,
  chaerul: { shirt: '#C4B79E', pants: '#3E3934', hat: 'peci', hatColor: '#2A2522' } satisfies CharacterLook,
  darwis: { shirt: '#CFC0A3', pants: '#4A433B', hat: 'none' } satisfies CharacterLook,
  djiaw: { shirt: '#9A8870', pants: '#4F463D', hat: 'none' } satisfies CharacterLook,
  maeda: { shirt: '#EFEAE0', pants: '#E0DACA', hat: 'army_cap', hatColor: '#EFEAE0' } satisfies CharacterLook,
  nishimura: { shirt: '#6B6A4E', pants: '#55543E', hat: 'army_cap', hatColor: '#6B6A4E', mood: 'stern' } satisfies CharacterLook,
  sipil: { shirt: '#DDD3BE', pants: '#4B443B', hat: 'peci', hatColor: '#2A2522' } satisfies CharacterLook,
  patung: { shirt: '#B9B4AA', pants: '#A8A398', skin: '#C4BFB5', hat: 'peci', hatColor: '#9C978D' } satisfies CharacterLook,
  pemandu: { shirt: '#2F5D62', pants: '#2B2B2B', hat: 'kerudung', hatColor: '#E3C9A8' } satisfies CharacterLook,
  teman: { shirt: '#F7F5EF', pants: '#B3261E', hat: 'none', scale: 0.8 } satisfies CharacterLook,
};

/** Kartu tempat (lihat docs: Rencana Cutscene & Stage v2). */
const PLACE = {
  museum: {
    name: 'Museum Perumusan Naskah Proklamasi',
    address: 'Jl. Imam Bonjol 1, Menteng, Jakarta Pusat',
    time: 'Masa kini · pagi, karyawisata sekolah',
    now: 'Museum yang bisa dikunjungi. Dulu rumah Laksamana Maeda, tempat naskah Proklamasi dirumuskan.',
    pin: MAP_POINTS.maeda,
  },
  menteng31: {
    name: 'Asrama Menteng 31',
    address: 'Jl. Menteng Raya 31, Jakarta (dulu Hotel Schomper)',
    time: '14 Agustus 1945 · malam',
    now: "Museum Gedung Joang '45, dibuka sebagai museum tahun 1974.",
    pin: MAP_POINTS.menteng31,
  },
  jalanMenteng: {
    name: 'Jalan Menteng Raya',
    address: 'Menteng, Jakarta — di depan Asrama Menteng 31',
    time: '14 Agustus 1945 · malam',
    now: "Jalan ini masih ada. Gedung asrama di tepinya kini Museum Gedung Joang '45.",
    pin: MAP_POINTS.menteng31,
  },
  bakteriologi: {
    name: 'Lembaga Bakteriologi',
    address: 'Jl. Pegangsaan Timur, Jakarta',
    time: '15 Agustus 1945 · malam',
    now: 'Tempat rapat para pemuda malam itu. Kondisi gedungnya sekarang belum kami pastikan.',
    pin: MAP_POINTS.cikini,
  },
  pegangsaanMalam: {
    name: 'Rumah Bung Karno',
    address: 'Jl. Pegangsaan Timur 56, Jakarta',
    time: '15 Agustus 1945 · ±22.00',
    now: 'Rumahnya sudah dibongkar. Kini menjadi Taman Proklamasi di Jl. Proklamasi.',
    pin: MAP_POINTS.pegangsaan,
  },
  jalanDesa: {
    name: 'Jalan ke Rengasdengklok',
    address: 'Asrama Cikini 71, Jakarta → Rengasdengklok, Karawang',
    time: '16 Agustus 1945 · dini hari',
    now: 'Perjalanan dari Jakarta ke Rengasdengklok kira-kira 2 jam lewat jalan desa dan sawah.',
    pin: MAP_POINTS.karawang,
  },
  djiaw: {
    name: 'Rumah Djiauw Kie Siong',
    address: 'Rengasdengklok, Karawang, Jawa Barat (di tepi Sungai Citarum)',
    time: '16 Agustus 1945 · pagi–siang',
    now: 'Rumah Sejarah Rengasdengklok, dirawat keturunannya. Markas PETA di dekatnya kini Monumen Kebulatan Tekad.',
    pin: MAP_POINTS.rengasdengklok,
  },
  pejambon: {
    name: 'Gedung Chuo Sangi-In, Pejambon',
    address: 'Jl. Pejambon, Jakarta (tempat rapat PPKI)',
    time: '16 Agustus 1945 · siang',
    now: 'Gedung Pancasila, di kompleks Kementerian Luar Negeri.',
    pin: MAP_POINTS.pejambon,
  },
  desIndes: {
    name: 'Hotel Des Indes',
    address: 'Jl. Gajah Mada (Harmoni), Jakarta — ditelepon dari Pegangsaan',
    time: '16 Agustus 1945 · malam',
    now: 'Hotelnya dibongkar tahun 1971, diganti kompleks pertokoan Duta Merlin.',
    pin: MAP_POINTS.desIndes,
  },
  maeda: {
    name: 'Rumah Laksamana Maeda',
    address: 'Jl. Imam Bonjol 1 (dulu Meiji Dori), Jakarta',
    time: '17 Agustus 1945 · dini hari',
    now: 'Museum Perumusan Naskah Proklamasi — tempat kamu berangkat tadi pagi.',
    pin: MAP_POINTS.maeda,
  },
  pegangsaanPagi: {
    name: 'Rumah Bung Karno',
    address: 'Jl. Pegangsaan Timur 56, Jakarta',
    time: 'Jumat, 17 Agustus 1945 · pagi',
    now: 'Taman Proklamasi. Ada Tugu Petir di tempat teras rumah dulu berdiri.',
    pin: MAP_POINTS.pegangsaan,
  },
} satisfies Record<string, PlaceCard>;

const SRC_SETNEG =
  'Dadan Wildan, "Membuka Catatan Sejarah: Detik-Detik Proklamasi, 17 Agustus 1945", Kementerian Sekretariat Negara RI, 2019.';
const SRC_SNI = 'Poesponegoro & Notosusanto (ed.). Sejarah Nasional Indonesia Jilid VI. Balai Pustaka.';
const SRC_HATTA = 'Mohammad Hatta. Sekitar Proklamasi. Tintamas, 1970.';

// Kursi Babak 3 mengikuti posisi dan arah hadap masing-masing tokoh.
const seatedLeaders: NPCDef[] = [
  { id: 'soekarno', name: 'Soekarno', role: 'Golongan Tua', position: [-1.6, -2.4], facing: 0, seated: true, look: LOOK.soekarno },
  { id: 'hatta', name: 'Moh. Hatta', role: 'Golongan Tua', position: [1.6, -2.4], facing: 0, seated: true, look: LOOK.hatta },
  { id: 'soebardjo', name: 'A. Soebardjo', role: 'Golongan Tua', position: [3.2, -2.4], facing: -20, seated: true, look: LOOK.soebardjo },
];

/**
 * Peristiwa Rengasdengklok (14–17 Agustus 1945) — versi 2.
 * Prolog + 9 babak + Epilog, dengan Raka (nama pemain) sebagai pencerita dari masa kini.
 * Rencana lengkap: dokumen "Rencana Cutscene & Stage — Rengasdengklok v2".
 */
const RAW_EVENT: HistoricalEvent = {
  slug: 'rengasdengklok-1945',
  title: 'Peristiwa Rengasdengklok',
  year: '1945',
  period: '14–17 Agustus 1945',
  description: 'Prolog, sembilan babak, dan epilog menuju Proklamasi Kemerdekaan Indonesia 1945.',
  rooms: [
    /* ================================================================== */
    /* PROLOG: Gedung yang Berbisik                                       */
    /* ================================================================== */
    {
      id: 'prolog_museum',
      babak: 'Prolog',
      era: 'now',
      title: 'Gedung yang Berbisik',
      dateLabel: 'Masa kini',
      location: PLACE.museum.name,
      place: PLACE.museum,
      intro: [
        { kind: 'latar', art: 'museum', caption: 'Masa kini', text: 'Hari ini kelas {nama} karyawisata ke museum. Bus sekolah berhenti di depan sebuah rumah tua bergaya Belanda.' },
        { kind: 'latar', art: 'museum', caption: 'Masa kini', text: 'Kata Bu Guru, di rumah ini dulu ada orang-orang yang begadang semalaman hanya untuk menulis satu lembar kertas.' },
        { kind: 'monolog', text: 'Satu lembar kertas? Semalaman? Aneh.' },
        { kind: 'line', speaker: 'Pemandu Museum', npcId: 'pemandu', text: 'Selamat datang! Rumah ini dulu milik seorang perwira Angkatan Laut Jepang, Laksamana Maeda.' },
        { kind: 'line', speaker: 'Pemandu Museum', npcId: 'pemandu', text: 'Di ruang makan ini, tanggal 17 Agustus 1945 dini hari, naskah Proklamasi dirumuskan.' },
        { kind: 'line', speaker: '{nama}', text: 'Kok bisa di rumah orang Jepang, Bu? Bukannya Jepang yang menjajah kita?' },
        { kind: 'line', speaker: 'Pemandu Museum', npcId: 'pemandu', text: 'Pertanyaan bagus! Jawabannya panjang. Coba lihat-lihat dulu, nanti kamu temukan sendiri.' },
      ],
      mission: 'Benda-benda pameran menyimpan petunjuk. Lihat setidaknya tiga, lalu dekati mesin tik tua di pojok.',
      outro: [
        { kind: 'monolog', text: 'Teman-teman sudah pindah ruangan. Kok sepi sekali di sini?' },
        { kind: 'line', speaker: 'Mesin Tik', text: 'Tik… tik… ting!' },
        { kind: 'line', speaker: '{nama}', text: 'Lho? Siapa yang mengetik?' },
        { kind: 'latar', art: 'typewriter', caption: 'Kertas di mesin tik', text: 'Huruf demi huruf muncul sendiri di atas kertas: “Saksikan. Bantu. Jangan ubah.”' },
        { kind: 'line', speaker: '{nama}', text: 'Saksikan apa? Ubah apa? …Halo?' },
      ],
      objective: 'Lihat 3 benda pameran, lalu dekati mesin tik.',
      playerName: 'Raka',
      playerIsRaka: true,
      playerLook: withCharacterModel('raka', LOOK.raka),
      playerStart: [0, 3.6],
      size: [14, 10],
      theme: { outdoor: false, timeOfDay: 'day', floor: '#B79E7F', wall: '#F1EBDF', trim: '#6E5A44', lamps: [[-3, -1.5], [3, -1.5]] },
      props: [
        { type: 'rug', position: [-1.2, -1.4], color: '#7A3B32' },
        { type: 'long_table', position: [-1.2, -1.4] },
        { type: 'typewriter', position: [4.6, -3.2], rotation: -20 },
        { type: 'shelf', position: [-4.6, -4.2] },
        { type: 'paper_stack', position: [3.6, 2.2] },
        { type: 'plant', position: [-5.9, 3.8] },
        { type: 'plant', position: [5.9, 3.8] },
      ],
      npcs: [
        { id: 'patung_1', name: 'Patung Soekarno', position: [-2.6, -2.5], facing: 20, decorative: true, look: LOOK.patung },
        { id: 'patung_2', name: 'Patung Hatta', position: [0.2, -2.5], facing: -20, decorative: true, look: LOOK.patung },
        { id: 'patung_3', name: 'Patung Soebardjo', position: [-1.2, -0.1], facing: 180, decorative: true, look: LOOK.patung },
        { id: 'pemandu', name: 'Pemandu Museum', position: [2.4, 2.6], facing: -120, look: LOOK.pemandu, barks: ['Silakan lihat-lihat, ya. Benda yang bertanda kaca pembesar boleh diperiksa.', 'Jangan lupa mampir ke ruang pengetikan di pojok.'] },
        { id: 'teman_1', name: 'Teman sekelas', position: [-4.6, 2.8], facing: 120, decorative: true, look: LOOK.teman },
        { id: 'teman_2', name: 'Teman sekelas', position: [-5.4, 2.0], facing: 100, decorative: true, look: { ...LOOK.teman, hat: 'kerudung', hatColor: '#F3EBD8' } },
      ],
      inspectables: [
        {
          id: 'info_ruang',
          label: 'Diorama Perumusan',
          position: [-1.2, 0.6],
          closeup: { kind: 'object', icon: '🗿', caption: 'Diorama tiga perumus di meja makan' },
          dialog: [
            { kind: 'line', speaker: 'Pemandu Museum', npcId: 'pemandu', text: 'Tiga patung ini Soekarno, Hatta, dan Achmad Soebardjo. Mereka merumuskan naskah Proklamasi di meja makan ini.' },
            { kind: 'line', speaker: '{nama}', text: 'Di meja makan? Bukan di kantor?' },
            { kind: 'line', speaker: 'Pemandu Museum', npcId: 'pemandu', text: 'Malam itu tidak ada tempat lain yang aman. Nanti kamu tahu ceritanya.' },
          ],
        },
        {
          id: 'info_foto',
          label: 'Foto 17 Agustus',
          position: [-4.6, -2.6],
          closeup: { kind: 'photo', art: 'photo', caption: 'Pengibaran bendera, 17 Agustus 1945 (ilustrasi)' },
          dialog: [
            { kind: 'monolog', text: 'Foto hitam-putih. Ada tiang bambu, bendera, dan orang-orang berdiri di halaman.' },
            { kind: 'line', speaker: 'Pemandu Museum', npcId: 'pemandu', text: 'Foto itu diambil Frans Mendur. Kalau dia tidak memotret, kita tidak punya gambar detik-detik Proklamasi.' },
          ],
        },
        {
          id: 'info_naskah',
          label: 'Naskah Ketikan',
          position: [3.0, 1.2],
          closeup: {
            kind: 'document',
            title: 'Naskah Proklamasi (ketikan)',
            style: 'typed',
            text: 'P R O K L A M A S I\n\nKami bangsa Indonesia dengan ini menjatakan Kemerdekaan Indonesia.\nHal-hal jang mengenai pemindahan kekoeasaan d.l.l., diselenggarakan dengan tjara saksama dan dalam tempo jang sesingkat-singkatnja.\n\nDjakarta, hari 17 boelan 8 tahoen 05\nAtas nama bangsa Indonesia.\nSoekarno/Hatta.',
          },
          dialog: [
            { kind: 'monolog', text: 'Ejaannya aneh. “Djakarta”, “boelan”, “tahoen 05”…' },
            { kind: 'line', speaker: 'Pemandu Museum', npcId: 'pemandu', text: 'Itu ejaan lama. Tahun 05 artinya tahun 2605 dalam kalender Jepang, sama dengan 1945.' },
          ],
        },
        {
          id: 'info_konsep',
          label: 'Konsep Tulisan Tangan',
          position: [0.9, -3.8],
          closeup: {
            kind: 'document',
            title: 'Konsep naskah (tulisan tangan Soekarno)',
            style: 'hand',
            text: 'Proklamasi\n\nKami bangsa Indonesia dengan ini menjatakan kemerdekaan Indonesia.\nHal2 jang mengenai pemindahan kekoeasaan d.l.l., diselenggarakan dengan tjara saksama dan dalam tempoh jang sesingkat-singkatnja.\n\nDjakarta, 17 - 8 - \'05\nWakil2 bangsa Indonesia.',
          },
          dialog: [
            { kind: 'monolog', text: 'Ada coretan di sana-sini. Ini konsep sebelum diketik.' },
            { kind: 'line', speaker: 'Pemandu Museum', npcId: 'pemandu', text: 'Kertas ini hampir dibuang ke tempat sampah, lho. Untung ada wartawan yang memungutnya.' },
          ],
        },
      ],
      mechanic: {
        type: 'explore',
        mustInspect: ['info_ruang', 'info_foto', 'info_naskah'],
        target: { position: [4.2, -2.2], label: 'Mesin Tik Replika' },
        progressLabel: 'Pameran',
      },
      controlHint: {
        mechanicId: 'explore_museum',
        mechanicName: 'Jelajah Museum',
        summary: 'Dekati tanda 🔍, lihat benda.',
        pcInstruction: [['WASD', 'Berjalan'], ['SPASI / E', 'Lihat Benda']],
        mobileInstruction: [['Joystick', 'Berjalan'], ['AKSI', 'Periksa']],
      },
      historicalReading: {
        title: 'Museum Perumusan Naskah Proklamasi',
        body: [
          'Gedung di Jalan Imam Bonjol No. 1, Jakarta, dulu adalah kediaman Laksamana Muda Tadashi Maeda, perwira Angkatan Laut Jepang. Di ruang makan rumah inilah naskah Proklamasi dirumuskan pada dini hari 17 Agustus 1945.',
          'Sekarang gedung ini menjadi Museum Perumusan Naskah Proklamasi yang terbuka untuk umum. Pengunjung dapat melihat ruang perumusan, ruang pengetikan, dan diorama para tokoh.',
        ],
        source: [SRC_SETNEG],
      },
    },

    /* ================================================================== */
    /* BABAK 1 · 1/2: Terbangun di Menteng (Raka)                         */
    /* ================================================================== */
    {
      id: 'jalan_menteng',
      babak: 'Babak 1 · 1/2',
      title: 'Terbangun di Menteng',
      dateLabel: '14 Agustus 1945, malam',
      location: PLACE.jalanMenteng.name,
      place: PLACE.jalanMenteng,
      transitionIn: { kind: 'timewarp_back', caption: 'Warna memudar menjadi cokelat seperti foto lama. Angka tahun berputar mundur…', stamp: '14 Agustus 1945' },
      intro: [
        { kind: 'latar', art: 'colonial', caption: 'Kilasan sejarah', text: 'Ratusan tahun, negeri kita dijajah Belanda. Tahun 1942, tentara Jepang datang dan mengusir Belanda.' },
        { kind: 'latar', art: 'colonial', caption: 'Kilasan sejarah', text: 'Jepang berjanji akan membantu kita merdeka. Tapi hidup rakyat malah makin susah.' },
        { kind: 'latar', art: 'meeting', caption: 'Kilasan sejarah', text: 'Tahun 1945, Jepang mulai kalah perang. Mereka membentuk PPKI, panitia untuk menyiapkan kemerdekaan. Ketuanya Soekarno, wakilnya Hatta.' },
        {
          kind: 'shot',
          caption: 'Jalan Menteng, malam hari',
          hold: 3.2,
          camera: { from: [-4.4, 0.55, 5.8], to: [-5.2, 0.8, 5.3], look: [-6.5, 0.2, 4.0], duration: 3.2 },
          actions: [
            { actor: 'player', teleport: [-6.5, 4.0], pose: 'lie', face: 90 },
            { actor: 'sukarni', teleport: [1.0, 4.5], face: -90 },
          ],
        },
        {
          kind: 'shot',
          caption: 'Langkah kaki mendekat…',
          hold: 3.4,
          camera: { from: [-1.5, 2.0, 8.8], to: [-2.5, 1.7, 8.2], look: [-2.5, 0.6, 4.2], lookTo: [-4.5, 0.5, 4.2], duration: 3.4 },
          actions: [{ actor: 'sukarni', moveTo: [-5.5, 4.3], speed: 2.3 }],
        },
        {
          kind: 'shot',
          speaker: 'Sukarni',
          npcId: 'sukarni',
          text: 'Hei, Dik! Bangun! Jangan tidur di jalan.',
          camera: { from: [-3.4, 2.6, 6.2], to: [-3.7, 2.3, 5.9], look: [-6.2, 0.3, 4.0], duration: 3 },
          actions: [{ actor: 'sukarni', teleport: [-5.5, 4.3], face: -90 }],
        },
        {
          kind: 'shot',
          monolog: true,
          text: 'Hmm… kepalaku pusing. Suara siapa itu?',
          camera: { from: [-6.0, 0.55, 5.3], to: [-6.2, 0.6, 5.1], look: [-6.6, 0.25, 4.0], duration: 3 },
        },
        {
          kind: 'shot',
          speaker: '{nama}',
          text: 'Lho… ini di mana, Kak?',
          camera: { from: [-5.6, 1.2, 7.4], to: [-5.9, 1.25, 6.6], look: [-6.0, 0.8, 4.1], duration: 2.6 },
          actions: [{ actor: 'player', pose: 'stand', face: 90 }],
        },
        {
          kind: 'shot',
          speaker: 'Sukarni',
          npcId: 'sukarni',
          text: 'Menteng. Sebentar lagi ada patroli Jepang. Anak kecil tidak boleh berkeliaran malam-malam.',
          camera: { from: [-7.9, 1.6, 2.6], to: [-7.7, 1.55, 2.9], look: [-5.5, 1.0, 4.3], duration: 3 },
        },
        {
          kind: 'shot',
          speaker: '{nama}',
          text: 'Jepang? Patroli? Ini… tahun berapa?',
          camera: { from: [-6.6, 1.3, 6.9], to: [-6.5, 1.25, 6.5], look: [-6.4, 0.85, 4.0], duration: 3 },
        },
        {
          kind: 'shot',
          speaker: 'Sukarni',
          npcId: 'sukarni',
          text: 'Tahun berapa? Kau ini aneh sekali. Bajumu juga aneh. Ikut aku ke asrama! Aku jalan duluan. Ikuti tanda, dan jangan sampai dilihat patroli.',
          camera: { from: [-7.8, 3.0, 7.0], to: [-7.0, 3.6, 6.2], look: [-3.0, 0.6, 1.0], lookTo: [-1, 0.6, -2], duration: 4 },
          actions: [{ actor: 'sukarni', moveTo: [1.4, -4.7], speed: 2.6 }],
        },
        {
          kind: 'shot',
          caption: 'Asrama Menteng 31 di ujung jalan. Patroli Kempeitai berjaga.',
          hold: 3.6,
          camera: { from: [0, 5.5, 9.5], to: [0, 7.5, 7.5], look: [0, 0.5, -2], lookTo: [0, 0, -3.5], duration: 3.6 },
          actions: [{ actor: 'sukarni', teleport: [1.4, -4.7], face: -40 }],
        },
        { kind: 'monolog', text: 'Saksikan, bantu, jangan ubah. Oke. Sekarang aku harus sampai ke pintu itu tanpa ketahuan.' },
      ],
      mission: 'Patroli Kempeitai menyisir jalan. Ikuti panah kuning ke pintu asrama, dan berlindunglah di balik peti kalau senter mendekat!',
      objective: 'Ikuti panah kuning ke pintu Asrama Menteng 31 tanpa terlihat patroli.',
      playerName: 'Raka',
      playerIsRaka: true,
      playerLook: withCharacterModel('raka', LOOK.raka),
      playerStart: [-6.5, 4.0],
      size: [18, 12],
      theme: { outdoor: true, timeOfDay: 'night', floor: '#5E584C', wall: '#3E3A33', trim: '#6E5A44', lamps: [[-3.5, 4.6], [3.5, 4.6], [-3.5, -4.4], [3.5, -4.4]] },
      props: [
        { type: 'house', position: [0, -8.4] },
        { type: 'lamp_post', position: [-3.5, 4.9] },
        { type: 'lamp_post', position: [3.5, 4.9] },
        { type: 'lamp_post', position: [-3.5, -4.7] },
        { type: 'lamp_post', position: [3.5, -4.7] },
        { type: 'crate', position: [-4.6, 1.8] },
        { type: 'crate', position: [-0.4, 0.9] },
        { type: 'barrel', position: [0.6, 1.6] },
        { type: 'bamboo_cluster', position: [3.6, -2.2] },
        { type: 'car', position: [6.0, 1.6], rotation: 8, color: '#2F3A33' },
        { type: 'tree', position: [-8.0, -5.0] },
        { type: 'tree', position: [8.0, -5.0] },
        { type: 'tree', position: [-8.0, 5.0] },
        { type: 'fence', position: [-6.4, -5.6] },
        { type: 'fence', position: [6.4, -5.6] },
      ],
      npcs: [
        {
          id: 'sukarni',
          name: 'Sukarni',
          role: 'Golongan Muda',
          position: [1.4, -4.7],
          facing: -40,
          look: LOOK.sukarni,
          barks: ['Sst! Cepat, Dik, lewat sini!', 'Jangan berdiri di bawah lampu jalan!'],
        },
      ],
      guards: [
        { id: 'street_guard_1', path: [[-1.6, 3.0], [6.2, 3.0]], speed: 1.35, viewDistance: 4.2, viewAngle: 56, pause: 1.8 },
        { id: 'street_guard_2', path: [[5.0, -4.2], [5.0, 0.4]], speed: 1.25, viewDistance: 4.0, viewAngle: 56, pause: 2.0 },
        { id: 'street_guard_3', path: [[-7.2, -1.8], [-3.4, -1.8]], speed: 1.2, viewDistance: 3.2, viewAngle: 52, pause: 2.2 },
      ],
      mechanic: {
        type: 'reach_point',
        target: { position: [0, -5.0], label: 'Pintu Asrama Menteng 31' },
        guide: [
          [-6.3, 3.2],
          [-6.4, 1.9],
          [-4.3, 0.2],
          [-1.4, -0.2],
          [1.6, -0.9],
          [2.3, -3.0],
          [1.0, -4.4],
        ],
        progressLabel: 'Menuju asrama',
      },
      controlHint: {
        mechanicId: 'reach_point',
        mechanicName: 'Mengendap',
        summary: 'Ikuti panah, hindari senter patroli.',
        pcInstruction: [['WASD', 'Berjalan'], ['Panah kuning', 'Arah tujuan']],
        mobileInstruction: [['Joystick', 'Berjalan'], ['Panah kuning', 'Arah tujuan']],
      },
      historicalReading: {
        title: 'Jakarta di Bawah Pendudukan Jepang',
        body: [
          'Sejak Maret 1942, Indonesia berada di bawah pendudukan Jepang. Polisi militer Jepang, Kempeitai, mengawasi kegiatan rakyat dengan ketat, terutama kegiatan pergerakan dan siaran radio.',
          'Pada Agustus 1945, para pemuda pergerakan sering berkumpul di asrama-asrama di Menteng, Jakarta, salah satunya Asrama Menteng 31. Di sana mereka berdiskusi tentang kemerdekaan dan bertukar kabar tentang perang.',
        ],
        source: [SRC_SNI, SRC_SETNEG],
      },
    },

    /* ================================================================== */
    /* BABAK 1 · 2/2: Radio Terlarang (Raka)                              */
    /* ================================================================== */
    {
      id: 'asrama_menteng31',
      babak: 'Babak 1 · 2/2',
      title: 'Radio Terlarang',
      dateLabel: '14 Agustus 1945, malam',
      location: PLACE.menteng31.name,
      place: PLACE.menteng31,
      transitionIn: { kind: 'door', caption: 'Pintu asrama berderit terbuka. Di dalam, lampu redup dan suara orang berbisik.', stamp: '14 Agustus 1945 · malam' },
      intro: [
        {
          kind: 'shot',
          caption: 'Di dalam Asrama Menteng 31',
          hold: 3,
          camera: { from: [0, 1.6, 4.8], to: [0, 2.0, 3.6], look: [0, 1.0, -3], duration: 3 },
        },
        {
          kind: 'shot',
          speaker: 'Sukarni',
          npcId: 'sukarni',
          text: 'Bung Sjahrir, Chaerul, ini anak yang kutemukan di jalan. Dia tidak punya tempat tidur.',
          camera: { from: [-4.2, 1.5, 0.4], to: [-4.0, 1.5, 0.0], look: [-1.0, 1.0, -3.0], duration: 3 },
        },
        {
          kind: 'shot',
          speaker: 'Sutan Sjahrir',
          npcId: 'sjahrir',
          text: 'Aku sudah dengar dari siaran luar negeri: Jepang hampir menyerah. Tapi kita butuh kepastian sebelum bertindak.',
          camera: { from: [1.5, 1.35, -0.8], to: [1.3, 1.35, -1.0], look: [0, 1.0, -3.2], duration: 3 },
        },
        {
          kind: 'shot',
          speaker: 'Chaerul Saleh',
          npcId: 'chaerul',
          text: 'Anak kecil tidak akan dicurigai patroli. Dik, kau tahu cara memutar tombol radio?',
          camera: { from: [-0.4, 1.4, -0.6], to: [-0.2, 1.4, -0.9], look: [1.9, 1.0, -3.3], duration: 3 },
        },
        { kind: 'monolog', text: 'Radio tabung? Ini seperti radio di rumah kakekku… cuma lebih besar.' },
      ],
      mission: 'Nyalakan radio tanpa terlihat patroli, lalu putar kenopnya sampai siaran luar negeri terdengar jelas.',
      outro: [
        { kind: 'latar', art: 'radio', caption: 'Siaran luar negeri', text: 'Dari balik desis radio terdengar kabar dalam bahasa Inggris: Jepang sudah menerima syarat untuk menyerah kepada Sekutu.' },
        { kind: 'line', speaker: 'Chaerul Saleh', npcId: 'chaerul', text: 'Jepang kalah! Kalau begitu tidak ada lagi yang berkuasa di sini. Ini kesempatan kita!' },
        { kind: 'line', speaker: 'Sutan Sjahrir', npcId: 'sjahrir', text: 'Kemerdekaan harus diumumkan oleh bangsa kita sendiri, jangan menunggu restu Jepang. Aku akan bicara lagi dengan Bung Hatta.' },
        { kind: 'line', speaker: 'Sukarni', npcId: 'sukarni', text: 'Besok kita kumpulkan semua kawan.' },
        { kind: 'monolog', text: 'Jepang menyerah… Jadi ini awal semuanya.' },
      ],
      quiz: {
        question: 'Mengapa para pemuda harus mendengarkan radio diam-diam?',
        options: ['Karena radionya rusak', 'Karena Jepang melarang rakyat mendengar siaran luar negeri', 'Karena siarannya hanya ada tengah malam'],
        answer: 1,
        explain: 'Pemerintah pendudukan Jepang melarang siaran luar negeri. Lewat radio rahasia, para pemuda tahu bahwa Jepang sudah kalah.',
      },
      objective: 'Nyalakan radio tanpa terlihat patroli, lalu cari 3 frekuensi siaran.',
      playerName: 'Raka',
      playerIsRaka: true,
      playerLook: withCharacterModel('raka', LOOK.raka),
      playerStart: [0, 3.6],
      size: [14, 10],
      theme: { outdoor: false, timeOfDay: 'night', floor: '#9A7F62', wall: '#D8CCB4', trim: '#62422B', lamps: [[-3.4, -1.6], [3.4, -1.6], [0, 2.0]] },
      props: [
        { type: 'rug', position: [0, 0.2], color: '#8B2626' },
        { type: 'cabinet', position: [-2.3, -1.5] },
        { type: 'cabinet', position: [2.3, -1.5] },
        { type: 'bed', position: [-5.1, 2.4] },
        { type: 'bed', position: [5.1, 2.4] },
        { type: 'plant', position: [-5.9, -3.6] },
        { type: 'plant', position: [5.9, -3.6] },
      ],
      inspectables: [
        {
          id: 'poster_3a',
          label: 'Poster Gerakan 3A',
          position: [-5.2, -0.6],
          closeup: {
            kind: 'document',
            title: 'Poster propaganda Jepang (1942)',
            style: 'print',
            text: 'GERAKAN 3A\n\nNIPPON PELINDOENG ASIA\nNIPPON PEMIMPIN ASIA\nNIPPON TJAHAJA ASIA',
          },
          dialog: [
            { kind: 'line', speaker: 'Sukarni', npcId: 'sukarni', text: 'Poster Gerakan 3A. Jepang menyebut dirinya pelindung, pemimpin, dan cahaya Asia.' },
            { kind: 'line', speaker: 'Sukarni', npcId: 'sukarni', text: 'Kenyataannya, rakyat dipaksa bekerja dan hasil panen diambil untuk perang.' },
          ],
        },
        {
          id: 'koran',
          label: 'Koran Asia Raya',
          position: [5.0, 0.6],
          closeup: {
            kind: 'document',
            title: 'Asia Raya (surat kabar zaman Jepang)',
            style: 'print',
            text: 'ASIA RAJA\n\nBala tentara Dai Nippon terus berdjoeang dengan gagah berani…\n\n(Koran diawasi Jepang. Berita kekalahan tidak pernah dimuat.)',
          },
          dialog: [
            { kind: 'monolog', text: 'Koran ini bilang Jepang masih menang. Padahal…' },
            { kind: 'line', speaker: 'Sutan Sjahrir', npcId: 'sjahrir', text: 'Koran dikendalikan Jepang, Dik. Kalau mau tahu kebenaran, kita harus mendengar radio luar negeri.' },
          ],
        },
      ],
      npcs: [
        {
          id: 'sukarni',
          name: 'Sukarni',
          role: 'Golongan Muda',
          position: [-1.9, -3.3],
          facing: 65,
          look: LOOK.sukarni,
          barks: ['Jangan sampai bayanganmu terlihat dari jendela!', 'Radionya di tengah, Dik. Cepat!'],
        },
        {
          id: 'chaerul',
          name: 'Chaerul Saleh',
          role: 'Golongan Muda',
          position: [1.9, -3.3],
          facing: -65,
          look: LOOK.chaerul,
          barks: ['Tahan tombolnya sampai lampu radio menyala.', 'Pelan-pelan memutarnya, sinyalnya halus sekali.'],
        },
        {
          id: 'sjahrir',
          name: 'Sutan Sjahrir',
          role: 'Tokoh pergerakan',
          position: [-4.2, -3.0],
          facing: 40,
          look: { shirt: '#E2D9C6', pants: '#5A4E42', hat: 'none' },
          barks: [
            'Selamat malam, Dik. Hati-hati, Kempeitai bisa lewat kapan saja.',
            'Aku khawatir… Bung Karno masih terlalu percaya pada janji Jepang.',
            'Dengarkan baik-baik siarannya. Kita perlu kepastian.',
          ],
        },
      ],
      guards: [
        { id: 'asrama_guard', path: [[-4.6, -0.2], [4.6, -0.2]], speed: 1.5, viewDistance: 4.5, viewAngle: 64, pause: 1.5 },
      ],
      mechanic: {
        type: 'stealth_tune',
        radioPosition: [0, -3.1],
        tuneDuration: 2.5,
        progressLabel: 'Sinyal',
        dial: {
          stations: [27, 71, 46],
          broadcast: [
            '…this is the news… Tokyo…',
            '…the Japanese Government… has decided… to accept…',
            '…Japan has accepted the terms of surrender of the Allied powers.',
          ],
          voice: 'Here is the news. Japan has accepted the terms of surrender of the Allied powers.',
        },
      },
      controlHint: {
        mechanicId: 'stealth_tune',
        mechanicName: 'Sadap Radio',
        summary: 'Nyalakan radio, putar frekuensi.',
        pcInstruction: [['Tahan SPASI', 'Nyalakan Radio'], ['A / D', 'Putar Kenop']],
        mobileInstruction: [['Tahan AKSI', 'Nyalakan Radio'], ['Seret kenop', 'Putar Frekuensi']],
      },
      historicalReading: {
        title: 'Kabar Kekalahan Jepang',
        body: [
          'Pada pertengahan Agustus 1945, Jepang menyerah kepada Sekutu setelah kota Hiroshima dan Nagasaki dibom. Pemerintah pendudukan Jepang di Indonesia melarang rakyat mendengarkan siaran radio luar negeri, sehingga kabar ini sempat ditutup-tutupi.',
          'Sutan Sjahrir dan kelompok pemuda mengetahui kabar itu dari siaran radio luar negeri yang didengarkan diam-diam. Asrama Menteng 31 adalah salah satu tempat berkumpulnya para pemuda pergerakan, seperti Sukarni dan Chaerul Saleh. Sekarang gedung itu menjadi Museum Gedung Joang ’45.',
        ],
        source: [SRC_SNI, SRC_SETNEG],
      },
    },

    /* ================================================================== */
    /* BABAK 2: Rapat Para Pemuda                                         */
    /* ================================================================== */
    {
      id: 'lembaga_bakteriologi',
      babak: 'Babak 2',
      title: 'Rapat Para Pemuda',
      dateLabel: '15 Agustus 1945, malam',
      location: PLACE.bakteriologi.name,
      place: PLACE.bakteriologi,
      transitionIn: { kind: 'sound_bridge', caption: 'Desis radio pelan-pelan berubah menjadi kokok ayam dan langkah kaki di jalan.', stamp: '15 Agustus 1945' },
      intro: [
        { kind: 'latar', art: 'meeting', caption: 'Ruang belakang laboratorium', text: 'Malam harinya, para pemuda berkumpul diam-diam di ruang belakang Lembaga Bakteriologi di Pegangsaan Timur. Chaerul Saleh memimpin rapat.' },
        { kind: 'line', speaker: 'Chaerul Saleh', npcId: 'chaerul', text: 'Kawan-kawan, kemerdekaan adalah hak rakyat Indonesia. Bukan urusan Jepang, bukan janji Jepang.' },
        { kind: 'line', speaker: 'Chaerul Saleh', npcId: 'chaerul', text: 'Kita perlu alasan-alasan yang kuat untuk Bung Karno. Dik, kau bisa jadi kurir? Tanyai kawan-kawan di sini, bawa alasan terbaik mereka padaku.' },
        { kind: 'line', speaker: '{nama}', text: 'Siap, Kak!' },
      ],
      mission: 'Tiga kawan menyimpan alasan yang kuat. Bawa semuanya ke Chaerul Saleh — tapi awas, keraguan berkeliaran di ruangan!',
      outro: [
        { kind: 'line', speaker: 'Chaerul Saleh', npcId: 'chaerul', text: 'Ini dia. Jepang sudah kalah, kemerdekaan hak kita, dan kita tidak perlu menunggu PPKI.' },
        { kind: 'line', speaker: 'Chaerul Saleh', npcId: 'chaerul', text: 'Wikana, Darwis — bawa keputusan ini ke rumah Bung Karno. Malam ini juga.' },
        { kind: 'monolog', text: 'Aku harus ikut. Aku harus lihat apa yang terjadi.' },
      ],
      grants: [{ id: 'keputusan_rapat', label: 'Keputusan rapat pemuda', icon: '📃' }],
      quiz: {
        question: 'Apa keputusan rapat para pemuda malam itu?',
        options: [
          'Menunggu sidang PPKI yang dibentuk Jepang',
          'Kemerdekaan adalah hak rakyat dan harus diumumkan tanpa menunggu Jepang',
          'Meminta Belanda kembali ke Indonesia',
        ],
        answer: 1,
        explain: 'Para pemuda sepakat bahwa kemerdekaan adalah hak rakyat Indonesia sendiri, jadi tidak perlu menunggu persetujuan Jepang.',
      },
      objective: 'Kumpulkan 3 alasan dari para pemuda, serahkan ke Chaerul Saleh.',
      playerName: 'Raka',
      playerIsRaka: true,
      playerLook: withCharacterModel('raka', LOOK.raka),
      playerStart: [0, 3.6],
      size: [14, 10],
      theme: { outdoor: false, timeOfDay: 'night', floor: '#A99E8B', wall: '#E0D6C4', trim: '#625648', lamps: [[-3.2, -1.2], [3.2, -1.2], [0, 2.4]] },
      props: [
        { type: 'lab_bench', position: [-5.6, -0.8], rotation: 90 },
        { type: 'lab_bench', position: [5.6, -0.8], rotation: 90 },
        { type: 'jar_shelf', position: [5.8, -4.55] },
        { type: 'table', position: [-4.8, 3.0] },
        { type: 'table', position: [4.8, 3.0] },
      ],
      npcs: [
        { id: 'chaerul', name: 'Chaerul Saleh', role: 'Pemimpin rapat', position: [0, -2.8], facing: 0, look: LOOK.chaerul, barks: ['Tanyai Wikana, Darwis, dan Sukarni. Bawa alasan mereka padaku.', 'Jangan dengarkan keraguan, Dik!'] },
        { id: 'wikana', name: 'Wikana', role: 'Golongan Muda', position: [-3.6, 1.0], facing: 90, look: LOOK.pemuda },
        { id: 'darwis', name: 'Darwis', role: 'Golongan Muda', position: [3.6, 1.0], facing: -90, look: LOOK.darwis },
        { id: 'sukarni', name: 'Sukarni', role: 'Golongan Muda', position: [-2.6, -3.0], facing: 30, look: LOOK.sukarni },
      ],
      mechanic: {
        type: 'collect_deliver',
        items: [
          {
            id: 'arg_kalah',
            label: 'Jepang sudah kalah',
            icon: '📻',
            source: { kind: 'npc', npcId: 'wikana' },
            dialog: [
              { kind: 'line', speaker: 'Wikana', npcId: 'wikana', text: 'Kau dengar sendiri radionya, Dik. Jepang sudah kalah perang.' },
              { kind: 'line', speaker: 'Wikana', npcId: 'wikana', text: 'Sekarang tidak ada yang berkuasa di negeri ini. Kekosongan ini kesempatan kita. Kalau menunggu, Sekutu keburu datang!' },
              { kind: 'monolog', text: 'Alasan pertama: Jepang sudah kalah. Kucatat di jurnal.' },
            ],
          },
          {
            id: 'arg_hak',
            label: 'Merdeka hak rakyat',
            icon: '✊',
            source: { kind: 'npc', npcId: 'darwis' },
            dialog: [
              { kind: 'line', speaker: 'Darwis', npcId: 'darwis', text: 'Merdeka itu hak kita sendiri, Dik. Bukan hadiah, bukan pemberian siapa-siapa.' },
              { kind: 'line', speaker: 'Darwis', npcId: 'darwis', text: 'Kalau kemerdekaan diberikan Jepang, dunia akan bilang Indonesia buatan Jepang. Kita tidak mau itu.' },
              { kind: 'monolog', text: 'Alasan kedua: kemerdekaan adalah hak rakyat, bukan hadiah.' },
            ],
          },
          {
            id: 'arg_ppki',
            label: 'Tanpa menunggu PPKI',
            icon: '📜',
            source: { kind: 'npc', npcId: 'sukarni' },
            dialog: [
              { kind: 'line', speaker: 'Sukarni', npcId: 'sukarni', text: 'PPKI itu panitia bentukan Jepang. Kalau kita menunggu PPKI, kita masih menunggu izin Jepang.' },
              { kind: 'line', speaker: 'Sukarni', npcId: 'sukarni', text: 'Umumkan saja oleh bangsa kita sendiri. Bung Karno dan Bung Hatta yang harus membacakannya, tapi tanpa Jepang!' },
              { kind: 'monolog', text: 'Alasan ketiga: jangan menunggu PPKI. Sekarang bawa semuanya ke Kak Chaerul.' },
            ],
          },
        ],
        deliverTo: { kind: 'npc', npcId: 'chaerul' },
        hazards: { label: 'Keraguan', count: 3, speed: 1.8, radius: 0.55 },
        progressLabel: 'Alasan',
      },
      controlHint: {
        mechanicId: 'collect_deliver_dodge',
        mechanicName: 'Kurir Alasan',
        summary: 'Hindari keraguan, kumpulkan 3 alasan.',
        pcInstruction: [['WASD', 'Berjalan & Hindar'], ['SPASI / E', 'Ambil & Serahkan']],
        mobileInstruction: [['Joystick', 'Berjalan & Hindar'], ['AKSI', 'Ambil & Serahkan']],
      },
      historicalReading: {
        title: 'Rapat Golongan Muda di Pegangsaan Timur',
        body: [
          'Pada 15 Agustus 1945 malam, para pemuda berapat di ruang belakang Lembaga Bakteriologi, Jalan Pegangsaan Timur, Jakarta. Rapat dipimpin Chaerul Saleh.',
          'Mereka memutuskan bahwa kemerdekaan Indonesia adalah hak dan soal rakyat Indonesia sendiri, tidak bergantung pada orang atau negara lain. Wikana dan Darwis diutus menyampaikan keputusan itu kepada Soekarno dan Hatta.',
        ],
        source: [SRC_SETNEG, SRC_SNI],
      },
    },

    /* ================================================================== */
    /* BABAK 3: Malam Panas di Pegangsaan 56 (Wikana)                     */
    /* ================================================================== */
    {
      id: 'pegangsaan_malam',
      babak: 'Babak 3',
      title: 'Malam Panas di Pegangsaan 56',
      dateLabel: '15 Agustus 1945, ±22.00',
      location: PLACE.pegangsaanMalam.name,
      place: PLACE.pegangsaanMalam,
      transitionIn: { kind: 'street_lamps', caption: '{nama} mengikuti Wikana dan Darwis. Lampu jalan menyala satu per satu sampai rumah nomor 56.', stamp: '15 Agustus 1945 · malam' },
      intro: [
        { kind: 'latar', art: 'night_house', caption: 'Pegangsaan Timur 56', text: 'Ruang tamu rumah Bung Karno penuh. Yang duduk orang-orang tua berjas. Yang berdiri anak-anak muda yang wajahnya tegang.' },
        { kind: 'monolog', text: 'Aku bersembunyi di dekat jendela. Dari sini semuanya terlihat.' },
        { kind: 'journal', character: 'Wikana', text: 'Malam ini, lihat lewat mata Wikana.' },
      ],
      mission: 'Kata-katamu malam ini akan diingat sejarah. Bicaralah dengan berani, tapi jangan menghina.',
      outro: [
        { kind: 'line', speaker: 'Wikana', npcId: 'wikana', text: 'Kalau Bung Karno tidak mengumumkan kemerdekaan malam ini juga, besok akan terjadi pertumpahan darah!', recorded: true },
        { kind: 'line', speaker: 'Soekarno', npcId: 'soekarno', text: 'Ini batang leherku! Seretlah aku ke pojok itu, dan potonglah leherku malam ini juga!', recorded: true },
        { kind: 'line', speaker: 'Soekarno', npcId: 'soekarno', text: 'Kalian pikir aku tidak ingin merdeka? Tapi aku tidak bisa memutuskan sendiri. Aku harus bicara dulu dengan para pemimpin lain.' },
        { kind: 'line', speaker: 'Moh. Hatta', npcId: 'hatta', text: 'Kalau kalian memang sudah siap, mengapa tidak kalian sendiri yang mengumumkan kemerdekaan? Usul ini tidak diperhitungkan dengan matang. Kami menolaknya.' },
        { kind: 'monolog', text: 'Dua-duanya ingin merdeka. Mereka cuma beda soal kapan dan bagaimana.' },
      ],
      quiz: {
        question: 'Apa yang membuat golongan tua dan golongan muda berbeda pendapat?',
        options: ['Golongan tua tidak ingin merdeka', 'Waktu dan cara mengumumkan kemerdekaan', 'Siapa yang menjadi presiden'],
        answer: 1,
        explain: 'Kedua golongan sama-sama ingin merdeka. Bedanya: golongan muda ingin secepatnya, golongan tua ingin lewat PPKI dengan perhitungan matang.',
      },
      consumes: ['keputusan_rapat'],
      objective: 'Dekati Bung Karno dan sampaikan desakan para pemuda.',
      playerName: 'Wikana',
      playerLook: withCharacterModel('wikana', LOOK.pemuda),
      playerStart: [0, 3.6],
      size: [14, 10],
      theme: { outdoor: false, timeOfDay: 'night', floor: '#9C8468', wall: '#E6DAC2', trim: '#5A3E2A', lamps: [[-3, -1.6], [3, -1.6], [0, 2.2]] },
      props: [
        { type: 'rug', position: [0, -1.2], color: '#7A3B32' },
        { type: 'table', position: [0, -1.4] },
        ...seatedLeaders.map(({ position, facing }) => ({ type: 'chair' as const, position, rotation: facing })),
        { type: 'cabinet', position: [-5.4, -3.6] },
        { type: 'plant', position: [5.9, -3.8] },
        { type: 'plant', position: [-5.9, 3.8] },
      ],
      npcs: [
        ...seatedLeaders,
        { id: 'darwis', name: 'Darwis', role: 'Golongan Muda', position: [-3.6, 1.6], facing: 150, look: LOOK.darwis },
      ],
      mechanic: {
        type: 'dialogue_choice',
        target: { kind: 'npc', npcId: 'soekarno' },
        title: 'Desakan Golongan Muda',
        progressLabel: 'Debat',
        rounds: [
          {
            speaker: 'Soekarno',
            line: 'Ada perlu apa malam-malam begini, anak-anak muda?',
            options: [
              { text: 'Kami datang membawa keputusan para pemuda, Bung. Kemerdekaan harus diumumkan sekarang juga.', good: true, replySpeaker: 'Soekarno', reply: 'Keputusan? Coba jelaskan.' },
              { text: 'Bung Karno cuma boneka Jepang!', good: false, replySpeaker: 'Darwis', reply: 'Kawan, kita datang untuk meyakinkan, bukan menghina. Ulangi dengan tenang.' },
              { text: 'Tidak ada apa-apa, Bung. Kami hanya lewat.', good: false, replySpeaker: 'Darwis', reply: 'Kita tidak boleh pulang dengan tangan kosong, Kawan!' },
            ],
          },
          {
            speaker: 'Soekarno',
            line: 'Aku Ketua PPKI. Aku tidak bisa bertindak sendiri tanpa rapat.',
            options: [
              { text: 'Tunggu saja kabar dari Tokyo, Bung.', good: false, replySpeaker: 'Darwis', reply: 'Justru itu yang tidak kita mau. Kita tidak menunggu Jepang!' },
              { text: 'PPKI dibentuk Jepang, Bung. Jepang sudah kalah. Kemerdekaan harus datang dari kita sendiri, bukan hadiah.', good: true, replySpeaker: 'Moh. Hatta', reply: 'Tapi tentara Jepang masih bersenjata lengkap di Jakarta. Kalian sudah memikirkan akibatnya?' },
              { text: 'Kalau begitu, biar kami saja yang jadi ketua.', good: false, replySpeaker: 'Darwis', reply: 'Bukan itu tujuan kita, Kawan.' },
            ],
          },
          {
            speaker: 'Moh. Hatta',
            line: 'Bagaimana kalau rakyat menjadi korban?',
            options: [
              { text: 'Rakyat dan para pemuda sudah siap, Bung. Kesempatan ini tidak boleh hilang.', good: true, replySpeaker: 'Soekarno', reply: '…Kalian benar-benar bersungguh-sungguh.' },
              { text: 'Itu bukan urusan kami.', good: false, replySpeaker: 'Darwis', reply: 'Nyawa rakyat urusan kita semua, Kawan.' },
            ],
          },
        ],
      },
      controlHint: {
        mechanicId: 'dialogue_choice',
        mechanicName: 'Pilih Kalimat',
        summary: 'Dekati tokoh, pilih kalimat yang tepat.',
        pcInstruction: [['WASD', 'Dekati Tokoh'], ['SPASI / E', 'Mulai Bicara']],
        mobileInstruction: [['Joystick', 'Dekati Tokoh'], ['AKSI', 'Mulai Bicara']],
      },
      historicalReading: {
        title: 'Perbedaan Pandangan Golongan Muda dan Golongan Tua',
        body: [
          'Sekitar pukul 22.00 tanggal 15 Agustus 1945, Wikana dan Darwis menyampaikan keputusan rapat pemuda kepada Soekarno di rumahnya, Jalan Pegangsaan Timur 56. Mereka menuntut agar kemerdekaan diumumkan keesokan harinya tanpa menunggu PPKI.',
          'Soekarno dan Hatta menolak. Golongan tua ingin kemerdekaan diputuskan melalui PPKI dan dengan perhitungan matang agar tidak terjadi bentrokan dengan tentara Jepang yang masih bersenjata.',
        ],
        source: [SRC_SETNEG, SRC_HATTA],
      },
    },

    /* ================================================================== */
    /* BABAK 4: Berangkat Sebelum Subuh (Singgih)                         */
    /* ================================================================== */
    {
      id: 'jalan_desa',
      babak: 'Babak 4',
      title: 'Berangkat Sebelum Subuh',
      dateLabel: '16 Agustus 1945, dini hari',
      location: PLACE.jalanDesa.name,
      place: PLACE.jalanDesa,
      transitionIn: { kind: 'wall_clock', caption: 'Detak jam dinding makin keras. Jarumnya bergerak ke angka dua belas…', stamp: '16 Agustus 1945 · tengah malam' },
      intro: [
        { kind: 'latar', art: 'meeting', caption: 'Asrama Cikini 71', text: 'Tengah malam, para pemuda berkumpul lagi di Asrama Cikini 71. Mereka mengambil keputusan yang sangat berani.' },
        { kind: 'line', speaker: 'Sukarni', npcId: 'sukarni', text: 'Bung Karno dan Bung Hatta harus kita bawa keluar Jakarta. Jauh dari pengaruh Jepang.' },
        { kind: 'line', speaker: 'Shodancho Singgih', text: 'Ke Rengasdengklok. Di sana ada pasukan PETA kawan kita. Tempatnya terpencil, mudah diawasi.' },
        { kind: 'line', speaker: 'Shodancho Singgih', text: 'Dik, kau ikut mobil belakang. Jangan bersuara.' },
        { kind: 'latar', art: 'night_house', caption: 'Menjelang subuh', text: 'Menjelang subuh, para pemuda membawa Soekarno dan Hatta pergi. Fatmawati dan Guntur yang masih bayi ikut serta.' },
        { kind: 'latar', art: 'night_house', caption: 'Catatan narator', text: 'Peristiwa ini sering disebut “penculikan”. Tapi para pemuda tidak berniat menyakiti. Mereka ingin menjauhkan Soekarno dan Hatta dari pengaruh Jepang.' },
        { kind: 'journal', character: 'Shodancho Singgih', text: 'Kisah ini milik Shodancho Singgih.' },
      ],
      mission: 'Langit timur mulai pucat. Bawa rombongan lewat jalan desa ke gerbang hijau, dan jangan sampai tersorot penjaga.',
      outro: [
        { kind: 'latar', art: 'rice_field', caption: 'Rengasdengklok', text: 'Pagi hari, rombongan tiba di Rengasdengklok, kota kecil di tepi Sungai Citarum, Karawang.' },
        { kind: 'monolog', text: 'Sungai itu Citarum. Jauh sekali dari Jakarta.' },
      ],
      quiz: {
        question: 'Mengapa pemuda memilih Rengasdengklok?',
        options: ['Karena dekat pantai', 'Ada pasukan PETA yang mendukung dan tempatnya terpencil', 'Karena rumah Soekarno ada di sana'],
        answer: 1,
        explain: 'Rengasdengklok terpencil dan dijaga pasukan PETA yang mendukung pemuda, sehingga jauh dari pengaruh tentara Jepang.',
      },
      objective: 'Kawal Soekarno–Hatta ke gerbang aman.',
      playerName: 'Shodancho Singgih',
      playerLook: withCharacterModel('singgih', LOOK.peta),
      playerStart: [-5.3, 4.1],
      size: [16, 12],
      theme: { outdoor: true, timeOfDay: 'dawn', floor: '#6A6355', wall: '#524B40', trim: '#8E7A44', lamps: [[-6.0, 4.0], [0.4, 3.6], [6.0, -1.8]] },
      props: [
        { type: 'lamp_post', position: [-6.2, 4.4] },
        { type: 'lamp_post', position: [6.2, -1.8] },
        { type: 'crate', position: [-2.6, 2.2] },
        { type: 'bamboo_cluster', position: [2.9, 2.4] },
        { type: 'crate', position: [0.9, -0.7] },
        { type: 'bamboo_cluster', position: [-4.6, -1.6] },
        { type: 'car', position: [5.1, -3.8], rotation: 14, color: '#334239' },
        { type: 'tree', position: [-6.6, -4.4] },
        { type: 'gate', position: [0, -5.2] },
      ],
      npcs: [
        { id: 'soekarno', name: 'Soekarno', position: [-6.3, 4.5], facing: 120, look: LOOK.soekarno },
        { id: 'hatta', name: 'Moh. Hatta', position: [-6.1, 5.2], facing: 120, look: LOOK.hatta },
        { id: 'sukarni', name: 'Sukarni', position: [2.3, -4.5], facing: -30, look: LOOK.sukarni },
      ],
      guards: [
        { id: 'road_guard_1', path: [[-0.4, 0.6], [-0.4, 3.6]], speed: 1.45, viewDistance: 4.5, viewAngle: 60, pause: 1.6 },
        { id: 'road_guard_2', path: [[3.5, -2.2], [-2.4, -2.2]], speed: 1.5, viewDistance: 4.5, viewAngle: 60, pause: 1.6 },
      ],
      mechanic: { type: 'stealth_escort', escortNpcIds: ['soekarno', 'hatta'], exitZone: { position: [0, -4.3], radius: 1.75 }, stoneCooldown: 2.5, progressLabel: 'Pengawalan' },
      controlHint: {
        mechanicId: 'stealth_escort',
        mechanicName: 'Kawal Senyap',
        summary: 'Alihkan penjaga, kawal ke gerbang hijau.',
        pcInstruction: [['WASD', 'Kawal Rombongan'], ['F', 'Lempar Batu']],
        mobileInstruction: [['Joystick', 'Kawal Rombongan'], ['Tombol Batu', 'Lempar Batu']],
      },
      historicalReading: {
        title: 'Soekarno–Hatta Dibawa ke Rengasdengklok',
        body: [
          'Pada dini hari 16 Agustus 1945, sekitar pukul 04.00, golongan muda membawa Soekarno, Fatmawati, Guntur, dan Mohammad Hatta keluar dari Jakarta menuju Rengasdengklok, Karawang. Rombongan dikawal Shodancho Singgih dari tentara PETA.',
          'Rengasdengklok dipilih karena letaknya terpencil dan dijaga pasukan PETA yang mendukung pemuda. Tujuannya menjauhkan kedua tokoh dari pengaruh Jepang agar mau segera memproklamasikan kemerdekaan.',
        ],
        source: [SRC_SETNEG, SRC_HATTA],
      },
    },

    /* ================================================================== */
    /* BABAK 5: Sehari di Rengasdengklok (Raka)                           */
    /* ================================================================== */
    {
      id: 'rumah_djiauw',
      babak: 'Babak 5',
      title: 'Sehari di Rengasdengklok',
      dateLabel: '16 Agustus 1945, pagi',
      location: PLACE.djiaw.name,
      place: PLACE.djiaw,
      transitionIn: { kind: 'map_route', caption: 'Garis merah menjalar dari Cikini ke Rengasdengklok. Suara mesin mobil memudar menjadi kokok ayam.', stamp: '16 Agustus 1945 · pagi' },
      intro: [
        { kind: 'latar', art: 'village', caption: 'Rengasdengklok', text: 'Rombongan sempat singgah di markas PETA, lalu dibawa ke rumah seorang petani Tionghoa bernama Djiauw Kie Siong. Rumahnya sederhana dan tidak mencolok.' },
        { kind: 'line', speaker: 'Djiauw Kie Siong', npcId: 'djiaw', text: 'Silakan, silakan masuk. Rumah ini kecil, tapi aman.' },
        { kind: 'line', speaker: 'Djiauw Kie Siong', npcId: 'djiaw', text: 'Anak siapa ini? Kecil-kecil sudah ikut tentara.' },
        { kind: 'line', speaker: '{nama}', text: 'Saya… cuma membantu, Pak. Boleh saya bantu angkat barang?' },
        { kind: 'line', speaker: 'Djiauw Kie Siong', npcId: 'djiaw', text: 'Wah, boleh sekali. Keluargaku akan pindah sebentar ke rumah anakku di sebelah.' },
      ],
      mission: 'Rumah ini akan menjadi tempat bersejarah. Pindahkan barang keluarga Djiauw ke rumah sebelah.',
      outro: [
        { kind: 'line', speaker: 'Sukarni', npcId: 'sukarni', text: 'Bung, Jepang sudah kalah. Mengapa tidak hari ini juga kita umumkan kemerdekaan?' },
        { kind: 'line', speaker: 'Soekarno', npcId: 'soekarno', text: 'Yang paling penting di dalam peperangan dan revolusi adalah saatnya yang tepat.', recorded: true },
        { kind: 'line', speaker: 'Soekarno', npcId: 'soekarno', text: 'Tanggal tujuh belas. Hari Jumat, bulan Ramadan, bulan suci. Aku percaya angka tujuh belas itu angka yang suci.' },
        { kind: 'latar', art: 'village', caption: 'Siang hari', text: 'Siang itu, Shodancho Singgih bicara berdua dengan Soekarno. Ia yakin Soekarno bersedia mengumumkan kemerdekaan setelah kembali ke Jakarta, lalu segera berangkat membawa kabar itu.' },
        { kind: 'monolog', text: 'Tujuh belas. Besok. Aku tahu itu benar. Tapi aku tidak boleh bilang siapa-siapa.' },
      ],
      quiz: {
        question: 'Tanggal berapa Soekarno ingin mengumumkan kemerdekaan?',
        options: ['16 Agustus', '17 Agustus', '1 September'],
        answer: 1,
        explain: 'Soekarno memilih tanggal 17. Hari itu hari Jumat di bulan Ramadan, dan ia menganggap angka 17 sebagai angka yang suci.',
      },
      objective: 'Pindahkan 4 barang keluarga Djiauw ke rumah sebelah.',
      playerName: 'Raka',
      playerIsRaka: true,
      playerLook: withCharacterModel('raka', LOOK.raka),
      playerStart: [0, 3.6],
      size: [14, 10],
      theme: { outdoor: false, timeOfDay: 'day', floor: '#B2936F', wall: '#DFCFAF', trim: '#6E4B32', lamps: [[-3.2, -1.8], [3.2, -1.8]] },
      props: [
        { type: 'rug', position: [0, -0.6], color: '#8B2626' },
        { type: 'long_table', position: [0, -0.6] },
        { type: 'bed', position: [-5.1, -3.0] },
        { type: 'table', position: [5.0, -2.5] },
        { type: 'plant', position: [5.8, 3.8] },
      ],
      npcs: [
        { id: 'soekarno', name: 'Soekarno', position: [-1.0, -2.0], facing: 0, look: LOOK.soekarno },
        { id: 'hatta', name: 'Moh. Hatta', position: [1.0, -2.0], facing: 0, look: LOOK.hatta },
        { id: 'fatmawati', name: 'Fatmawati', position: [-3.4, -2.7], facing: 50, look: LOOK.fatmawati },
        { id: 'sukarni', name: 'Sukarni', position: [2.8, -2.8], facing: -30, look: LOOK.sukarni },
        { id: 'djiaw', name: 'Djiauw Kie Siong', role: 'Pemilik rumah', position: [-4.4, 2.6], facing: 70, look: LOOK.djiaw, barks: ['Taruh barangnya di rumah sebelah, ya, Nak.', 'Tamu-tamu ini orang penting. Biar mereka beristirahat.'] },
      ],
      mechanic: {
        type: 'collect_deliver',
        items: [
          { id: 'tikar', label: 'Tikar', icon: '🧺', source: { kind: 'floor', position: [-3.8, 0.9] } },
          { id: 'lampu', label: 'Lampu minyak', icon: '🪔', source: { kind: 'floor', position: [4.2, 1.4] } },
          { id: 'karung', label: 'Karung beras', icon: '🌾', source: { kind: 'floor', position: [-2.0, 3.4] } },
          { id: 'kursi', label: 'Kursi kayu', icon: '🪑', source: { kind: 'floor', position: [5.4, -0.4] } },
        ],
        deliverTo: { kind: 'point', position: [-5.4, 3.6], label: 'Ke rumah sebelah' },
        progressLabel: 'Barang',
      },
      controlHint: {
        mechanicId: 'collect_deliver_move',
        mechanicName: 'Rumah yang Dipinjamkan',
        summary: 'Ambil barang, bawa ke rumah sebelah.',
        pcInstruction: [['WASD', 'Berjalan'], ['SPASI / E', 'Ambil & Taruh']],
        mobileInstruction: [['Joystick', 'Berjalan'], ['AKSI', 'Ambil & Taruh']],
      },
      historicalReading: {
        title: 'Rumah Djiauw Kie Siong di Rengasdengklok',
        body: [
          'Di Rengasdengklok, Soekarno, Hatta, Fatmawati, dan Guntur ditempatkan di rumah Djiauw Kie Siong, seorang petani keturunan Tionghoa. Keluarga Djiauw merelakan rumahnya dipakai dan pindah sementara.',
          'Para pemuda terus mendesak, tetapi Soekarno dan Hatta tetap berpendirian. Rumah itu kini dikenal sebagai Rumah Sejarah Rengasdengklok, sedangkan bekas markas PETA di dekatnya menjadi Monumen Kebulatan Tekad.',
        ],
        source: [SRC_SETNEG, SRC_SNI],
      },
    },

    /* ================================================================== */
    /* BABAK 6: Jaminan Nyawa (Soebardjo)                                 */
    /* ================================================================== */
    {
      id: 'jaminan_nyawa',
      babak: 'Babak 6',
      title: 'Jaminan Nyawa',
      dateLabel: '16 Agustus 1945, siang',
      location: PLACE.pejambon.name,
      place: PLACE.pejambon,
      transitionIn: { kind: 'split_screen', caption: 'Sementara itu di Jakarta, orang-orang kebingungan. Ke mana perginya Ketua dan Wakil Ketua PPKI?', stamp: '16 Agustus 1945 · siang' },
      intro: [
        { kind: 'latar', art: 'empty_chairs', caption: 'Pejambon, Jakarta', text: 'Pukul sepuluh pagi, rapat PPKI seharusnya dimulai. Tapi kursi ketua dan wakil ketua kosong.' },
        { kind: 'monolog', text: 'Sementara aku di Rengasdengklok, di Jakarta ada orang yang sedang mencari jalan keluar.' },
        { kind: 'journal', character: 'Achmad Soebardjo', text: 'Satu orang bisa meredakan dua kubu. Kali ini, kau Achmad Soebardjo.' },
      ],
      mission: 'Wikana tidak mau mengalah. Cari kata-kata yang membuat kedua pihak merasa aman.',
      outro: [
        { kind: 'latar', art: 'rice_field', caption: 'Perjalanan ke Rengasdengklok', text: 'Jusuf Kunto mengantar Soebardjo dan sekretarisnya, Sudiro, ke Rengasdengklok. Sore hari mereka tiba di markas PETA.' },
        { kind: 'line', speaker: 'Cudanco Subeno', text: 'Apa jaminannya bahwa kemerdekaan benar-benar akan diumumkan?' },
        { kind: 'line', speaker: 'A. Soebardjo', text: 'Proklamasi akan diumumkan besok, tanggal 17 Agustus, selambat-lambatnya pukul dua belas siang. Kalau tidak terjadi, aku yang menanggungnya dengan nyawaku.', recorded: true },
        { kind: 'line', speaker: 'Cudanco Subeno', text: '…Baik. Rombongan boleh kembali ke Jakarta.' },
        { kind: 'monolog', text: 'Dia mempertaruhkan nyawanya untuk satu janji.' },
      ],
      quiz: {
        question: 'Apa yang dijanjikan Soebardjo kepada para pemuda?',
        options: [
          'Proklamasi diumumkan besok paling lambat pukul 12.00, dengan jaminan nyawanya',
          'Soekarno akan diangkat menjadi raja',
          'Jepang akan pergi dari Indonesia hari itu juga',
        ],
        answer: 0,
        explain: 'Soebardjo menjamin dengan nyawanya bahwa Proklamasi akan diumumkan pada 17 Agustus 1945 selambat-lambatnya pukul 12.00.',
      },
      objective: 'Yakinkan Wikana dengan kata-kata yang menenangkan.',
      playerName: 'Achmad Soebardjo',
      playerLook: withCharacterModel('soebardjo', LOOK.soebardjo),
      playerStart: [0, 3.6],
      size: [14, 10],
      theme: { outdoor: false, timeOfDay: 'day', floor: '#A58B6C', wall: '#EDE4D2', trim: '#5E4632', lamps: [[-3, -1.8], [3, -1.8]] },
      props: [
        { type: 'rug', position: [0, -1.6], color: '#5B3A2C' },
        { type: 'long_table', position: [0, -1.6] },
        { type: 'chair', position: [-1.8, -2.8] },
        { type: 'chair', position: [1.8, -2.8] },
        { type: 'shelf', position: [-4.8, -4.2] },
        { type: 'desk', position: [4.6, 2.4] },
        { type: 'plant', position: [-5.9, 3.8] },
      ],
      npcs: [
        { id: 'wikana', name: 'Wikana', role: 'Golongan Muda', position: [3.2, 0.4], facing: -110, look: LOOK.pemuda },
        { id: 'sudiro', name: 'Sudiro', role: 'Sekretaris Soebardjo', position: [-3.4, 1.4], facing: 90, look: LOOK.sipil },
        { id: 'anggota_1', name: 'Anggota PPKI', position: [-3.2, -2.6], facing: 30, decorative: true, look: { ...LOOK.sipil, shirt: '#E6DFCE' } },
        { id: 'anggota_2', name: 'Anggota PPKI', position: [3.4, -2.6], facing: -30, decorative: true, look: { ...LOOK.sipil, shirt: '#C9BDA5' } },
      ],
      mechanic: {
        type: 'dialogue_choice',
        target: { kind: 'npc', npcId: 'wikana' },
        title: 'Meja Perundingan',
        meterLabel: 'Kepercayaan Wikana',
        progressLabel: 'Runding',
        rounds: [
          {
            speaker: 'Wikana',
            line: 'Bung Karno dan Bung Hatta aman. Mereka tidak akan kembali sebelum kemerdekaan diumumkan.',
            options: [
              { text: 'Kembalikan mereka sekarang juga!', good: false, replySpeaker: 'Wikana', reply: 'Tidak bisa. Kami tidak akan menyerahkan mereka begitu saja.' },
              { text: 'Aku paham tujuan kalian. Mari cari jalan yang aman untuk semua.', good: true, replySpeaker: 'Wikana', reply: 'Jalan yang aman? Apa maksudmu, Bung?' },
              { text: 'Kalau begitu, proklamasikan saja tanpa mereka.', good: false, replySpeaker: 'Wikana', reply: 'Rakyat menunggu suara Bung Karno dan Bung Hatta, bukan suara kami.' },
            ],
          },
          {
            speaker: 'Wikana',
            line: 'Di Jakarta ada tentara Jepang. Bagaimana kalau mereka menghalangi?',
            options: [
              { text: 'Laksamana Maeda bersedia menjamin keselamatan. Rumahnya aman untuk kita berkumpul.', good: true, replySpeaker: 'Wikana', reply: 'Rumah Maeda… Angkatan Laut Jepang memang tidak seketat Angkatan Darat.' },
              { text: 'Kita lawan saja tentara Jepang dengan senjata.', good: false, replySpeaker: 'Sudiro', reply: 'Pak, itu bisa membuat banyak rakyat menjadi korban.' },
            ],
          },
          {
            speaker: 'Wikana',
            line: 'Bagaimana kami bisa percaya proklamasi benar-benar terjadi?',
            options: [
              { text: 'Proklamasi harus diumumkan di Jakarta, oleh Bung Karno dan Bung Hatta sendiri. Besok, dan aku sendiri yang menjaminnya.', good: true, replySpeaker: 'Wikana', reply: '…Baik. Jusuf Kunto akan mengantarmu ke Rengasdengklok.' },
              { text: 'Nanti saja kita bicarakan lagi minggu depan.', good: false, replySpeaker: 'Wikana', reply: 'Minggu depan? Kesempatan ini bisa hilang besok!' },
              { text: 'Tunggu saja keputusan dari Tokyo.', good: false, replySpeaker: 'Wikana', reply: 'Kami tidak menunggu Jepang lagi, Bung.' },
            ],
          },
        ],
      },
      controlHint: {
        mechanicId: 'dialogue_negotiation',
        mechanicName: 'Meja Perundingan',
        summary: 'Naikkan kepercayaan lawan bicara.',
        pcInstruction: [['WASD', 'Dekati Tokoh'], ['SPASI / E', 'Mulai Bicara']],
        mobileInstruction: [['Joystick', 'Dekati Tokoh'], ['AKSI', 'Mulai Bicara']],
      },
      historicalReading: {
        title: 'Jaminan Achmad Soebardjo',
        body: [
          'Pada 16 Agustus 1945, rapat PPKI di Jakarta batal karena Soekarno dan Hatta tidak ada. Achmad Soebardjo, dari golongan tua, berunding dengan Wikana dari golongan muda dan mencapai kesepakatan: proklamasi akan dilaksanakan di Jakarta.',
          'Diantar Jusuf Kunto, Soebardjo menuju Rengasdengklok. Di sana ia memberi jaminan dengan nyawanya bahwa Proklamasi akan diumumkan keesokan harinya, 17 Agustus 1945, paling lambat pukul 12.00. Para pemuda pun melepas rombongan kembali ke Jakarta.',
        ],
        source: [SRC_SETNEG, SRC_SNI],
      },
    },

    /* ================================================================== */
    /* BABAK 7: Pintu-pintu yang Tertutup (Raka)                          */
    /* ================================================================== */
    {
      id: 'papan_telepon',
      babak: 'Babak 7',
      title: 'Pintu-pintu yang Tertutup',
      dateLabel: '16 Agustus 1945, malam',
      location: PLACE.desIndes.name,
      place: PLACE.desIndes,
      transitionIn: { kind: 'sunset', caption: 'Mobil rombongan berangkat saat matahari terbenam. Waktu tinggal beberapa jam sebelum janji itu harus ditepati.', stamp: '16 Agustus 1945 · malam' },
      intro: [
        { kind: 'latar', art: 'night_house', caption: 'Kembali ke Jakarta', text: 'Malam hari, rombongan tiba di Jakarta. Fatmawati dan Guntur diantar pulang lebih dulu.' },
        { kind: 'line', speaker: 'Moh. Hatta', npcId: 'hatta', text: 'Bung Soebardjo, kita harus rapat malam ini juga. Hubungi Hotel Des Indes, tempat anggota PPKI menginap.' },
        { kind: 'line', speaker: 'A. Soebardjo', npcId: 'soebardjo', text: 'Telepon di sini harus disambung lewat papan operator. Siapa yang bisa?' },
        { kind: 'line', speaker: '{nama}', text: 'Saya pernah lihat di film! …Maksud saya, saya bisa coba, Pak.' },
      ],
      mission: 'Kabel-kabel ini menghubungkan sejarah. Cari sambungan yang mau menjawab.',
      outro: [
        { kind: 'latar', art: 'night_house', caption: 'Rumah Mayjen Nishimura', text: 'Sebelum rapat, Soekarno dan Hatta, ditemani Maeda, menemui Mayor Jenderal Nishimura, pejabat tinggi tentara Jepang.' },
        { kind: 'line', speaker: 'Mayjen Nishimura', npcId: 'nishimura', text: 'Jepang sudah menyerah kepada Sekutu. Kami harus menjaga keadaan tetap seperti sekarang. Rapat PPKI untuk proklamasi saya larang.' },
        { kind: 'line', speaker: 'Moh. Hatta', npcId: 'hatta', text: 'Jadi Jepang tidak akan menepati janjinya sendiri?' },
        { kind: 'monolog', text: 'Dari wajah Bung Hatta saat keluar, aku tahu jawabannya: tidak. Sekarang mereka harus berjalan sendiri.' },
      ],
      quiz: {
        question: 'Mengapa Nishimura melarang proklamasi?',
        options: [
          'Jepang sudah menyerah kepada Sekutu dan diperintahkan menjaga keadaan',
          'Karena Nishimura ingin menjadi presiden',
          'Karena rapatnya terlalu malam',
        ],
        answer: 0,
        explain: 'Setelah menyerah, tentara Jepang diperintahkan Sekutu menjaga keadaan tetap seperti semula. Karena itu Nishimura melarang rapat proklamasi.',
      },
      objective: 'Sambungkan telepon ke tempat rapat yang mau menerima.',
      playerName: 'Raka',
      playerIsRaka: true,
      playerLook: withCharacterModel('raka', LOOK.raka),
      playerStart: [0, 3.2],
      size: [12, 9],
      theme: { outdoor: false, timeOfDay: 'night', floor: '#8F7458', wall: '#E2D6BE', trim: '#4E3626', lamps: [[-2.4, -1.4], [2.4, -1.4]] },
      props: [
        { type: 'rug', position: [-1.2, 0], color: '#6E2F2A' },
        { type: 'desk', position: [3.6, -3.1] },
        { type: 'cabinet', position: [4.9, -3.4] },
        { type: 'table', position: [-1.6, -1.0] },
        { type: 'chair', position: [-2.8, -1.0] },
        { type: 'plant', position: [-5.0, 3.3] },
      ],
      npcs: [
        { id: 'soekarno', name: 'Soekarno', position: [-2.6, -2.4], facing: 30, look: LOOK.soekarno },
        { id: 'hatta', name: 'Moh. Hatta', position: [-0.6, -2.4], facing: -10, look: LOOK.hatta },
        { id: 'soebardjo', name: 'A. Soebardjo', position: [1.6, -1.4], facing: -60, look: LOOK.soebardjo },
      ],
      mechanic: {
        type: 'switchboard',
        target: { kind: 'point', position: [3.4, -2.1], label: 'Papan Operator' },
        progressLabel: 'Sambungan',
        lines: [
          { id: 'menteng', label: 'Asrama Menteng 31', number: 'Saluran 1' },
          { id: 'desindes', label: 'Hotel Des Indes', number: 'Saluran 2' },
          { id: 'pasar', label: 'Toko di Pasar Baru', number: 'Saluran 3' },
          { id: 'maeda', label: 'Rumah Laks. Maeda', number: 'Saluran 4' },
          { id: 'cikini', label: 'Asrama Cikini 71', number: 'Saluran 5' },
          { id: 'stasiun', label: 'Stasiun Gambir', number: 'Saluran 6' },
        ],
        steps: [
          { prompt: 'Bung Hatta minta disambungkan ke hotel tempat anggota PPKI menginap.', correctLineId: 'desindes', speaker: 'Petugas Hotel', reply: 'Maaf, Tuan. Peraturan hotel melarang kegiatan setelah pukul sepuluh malam.' },
          { prompt: 'Hotel menolak. Cari tempat lain yang aman dan mau menerima rapat malam ini.', correctLineId: 'maeda', speaker: 'Laks. Maeda', reply: 'Silakan. Rumah saya terbuka untuk kalian.' },
        ],
        phonebook: [
          'Hotel Des Indes — hotel besar di Harmoni. Banyak anggota PPKI dari daerah menginap di sini.',
          'Laksamana Maeda — perwira Angkatan Laut Jepang, tinggal di Meiji Dori 1. Ia bersimpati pada kemerdekaan Indonesia.',
          'Asrama Menteng 31 dan Cikini 71 — asrama para pemuda. Terlalu sempit dan mudah diawasi Kempeitai.',
        ],
      },
      controlHint: {
        mechanicId: 'switchboard',
        mechanicName: 'Papan Operator',
        summary: 'Colokkan kabel ke saluran yang tepat.',
        pcInstruction: [['WASD', 'Dekati Papan'], ['SPASI / E', 'Buka Papan']],
        mobileInstruction: [['Joystick', 'Dekati Papan'], ['AKSI', 'Buka Papan']],
      },
      historicalReading: {
        title: 'Mencari Tempat Rapat',
        body: [
          'Setibanya di Jakarta pada malam 16 Agustus 1945, para tokoh mencari tempat untuk rapat. Hotel Des Indes menolak karena ada larangan kegiatan setelah pukul 22.00. Laksamana Muda Tadashi Maeda kemudian menawarkan rumahnya di Jalan Imam Bonjol No. 1.',
          'Soekarno dan Hatta, ditemani Maeda, juga menemui Mayor Jenderal Nishimura. Nishimura melarang proklamasi karena Jepang harus menjaga keadaan setelah menyerah kepada Sekutu. Sejak itu Soekarno dan Hatta yakin tidak ada gunanya lagi berunding dengan Jepang.',
        ],
        source: [SRC_SETNEG, SRC_HATTA],
      },
    },

    /* ================================================================== */
    /* BABAK 8 · 1/2: Malam di Rumah Maeda — Susun Naskah (Raka)          */
    /* ================================================================== */
    {
      id: 'rumah_maeda',
      babak: 'Babak 8 · 1/2',
      title: 'Malam di Rumah Maeda',
      dateLabel: '17 Agustus 1945, dini hari',
      location: PLACE.maeda.name,
      place: PLACE.maeda,
      transitionIn: { kind: 'door', caption: 'Pintu kantor Nishimura tertutup keras. Lalu sebuah pintu lain terbuka, dengan cahaya hangat dari dalam.', stamp: '17 Agustus 1945 · lewat tengah malam' },
      intro: [
        { kind: 'latar', art: 'night_house', caption: 'Jl. Imam Bonjol 1', text: 'Lewat tengah malam, rumah Laksamana Maeda penuh. Ada anggota PPKI, para pemuda, dan tokoh-tokoh lain.' },
        { kind: 'monolog', text: 'Tunggu. Aku kenal ruangan ini. Tangga ini. Ruang makan ini. Ini museum yang tadi pagi aku kunjungi!' },
        { kind: 'line', speaker: 'Laks. Maeda', npcId: 'maeda', text: 'Saya akan naik ke kamar. Ini urusan bangsa Indonesia. Silakan.' },
        { kind: 'line', speaker: 'Soekarno', npcId: 'soekarno', text: 'Kalimat pertama harus jelas. Kita menyatakan merdeka.' },
        { kind: 'line', speaker: 'A. Soebardjo', npcId: 'soebardjo', text: 'Bagaimana kalau: “Kami bangsa Indonesia dengan ini menyatakan kemerdekaan Indonesia.”' },
        { kind: 'line', speaker: 'Moh. Hatta', npcId: 'hatta', text: 'Lalu kalimat kedua: soal pemindahan kekuasaan harus dilakukan dengan cermat dan secepat-cepatnya.' },
      ],
      mission: 'Kertas-kertas konsep berserakan. Kumpulkan dari para perumus, lalu susun di meja Sayuti Melik.',
      outro: [
        { kind: 'line', speaker: 'Soekarno', npcId: 'soekarno', text: 'Keadaan yang mendesak telah memaksa kita semua mempercepat pelaksanaan Proklamasi Kemerdekaan.', recorded: true },
        { kind: 'line', speaker: 'Soekarno', npcId: 'soekarno', text: 'Saya usulkan naskah ini ditandatangani oleh semua yang hadir.' },
        { kind: 'line', speaker: 'Para pemuda', text: 'Tidak bisa! Kami tidak mau tanda tangan bersama orang-orang yang pernah bekerja untuk Jepang!' },
        { kind: 'line', speaker: 'Sukarni', npcId: 'sukarni', text: 'Cukup dua orang saja yang tanda tangan: Bung Karno dan Bung Hatta, atas nama bangsa Indonesia.' },
        { kind: 'monolog', text: 'Semua mengangguk. Sekarang naskah ini harus diketik rapi.' },
      ],
      quiz: {
        question: 'Siapa yang menandatangani naskah Proklamasi?',
        options: ['Semua yang hadir di rumah Maeda', 'Soekarno dan Hatta atas nama bangsa Indonesia', 'Laksamana Maeda'],
        answer: 1,
        explain: 'Atas usul Sukarni, naskah ditandatangani Soekarno dan Hatta saja, atas nama bangsa Indonesia.',
      },
      grants: [{ id: 'konsep_naskah', label: 'Konsep naskah tulisan tangan', icon: '📝' }],
      objective: 'Kumpulkan 3 konsep kalimat, susun di meja Sayuti Melik.',
      playerName: 'Raka',
      playerIsRaka: true,
      playerLook: withCharacterModel('raka', LOOK.raka),
      playerStart: [0, 3.6],
      size: [14, 10],
      theme: { outdoor: false, timeOfDay: 'night', floor: '#947252', wall: '#E2D8C4', trim: '#523826', lamps: [[0, -0.5], [-4.0, -1.8], [4.0, -1.8], [0, 2.6]] },
      props: [
        { type: 'rug', position: [0, -0.5], color: '#8B2626' },
        { type: 'long_table', position: [0, -0.5] },
        { type: 'typewriter', position: [4.4, -3.1], rotation: -20 },
        { type: 'shelf', position: [-4.4, -4.3] },
        { type: 'plant', position: [-5.9, 3.8] },
        { type: 'plant', position: [5.9, 3.8] },
      ],
      npcs: [
        { id: 'soekarno', name: 'Soekarno', position: [-2.35, -0.5], facing: 90, look: LOOK.soekarno },
        { id: 'hatta', name: 'Moh. Hatta', position: [2.35, -0.5], facing: -90, look: LOOK.hatta },
        { id: 'soebardjo', name: 'A. Soebardjo', position: [0, -2.0], facing: 0, look: LOOK.soebardjo },
        { id: 'sayuti', name: 'Sayuti Melik', position: [4.2, -2.0], facing: 170, look: LOOK.sayuti },
        { id: 'sukarni', name: 'Sukarni', position: [-3.6, 2.2], facing: 140, look: LOOK.sukarni },
        { id: 'maeda', name: 'Laks. Maeda', position: [-4.8, 0.7], facing: 75, look: LOOK.maeda },
      ],
      mechanic: {
        type: 'puzzle_assemble',
        pieces: [
          { id: 'kalimat_1', fromNpcId: 'soebardjo', order: 0, text: 'Kami bangsa Indonesia dengan ini menjatakan kemerdekaan Indonesia.' },
          { id: 'kalimat_2', fromNpcId: 'hatta', order: 1, text: 'Hal-hal jang mengenai pemindahan kekoeasaan d.l.l., diselenggarakan dengan tjara saksama dan dalam tempoh jang sesingkat-singkatnja.' },
          { id: 'kalimat_3', fromNpcId: 'soekarno', order: 2, text: "Djakarta, 17 - 8 - '05. Wakil-wakil bangsa Indonesia." },
        ],
        assembleNpcId: 'sayuti',
        progressLabel: 'Konsep',
      },
      controlHint: {
        mechanicId: 'puzzle_assemble',
        mechanicName: 'Susun Naskah',
        summary: 'Ambil 3 kalimat, susun urutannya.',
        pcInstruction: [['WASD', 'Hampiri Perumus'], ['SPASI / E', 'Ambil & Susun']],
        mobileInstruction: [['Joystick', 'Hampiri Perumus'], ['AKSI', 'Ambil & Susun']],
      },
      historicalReading: {
        title: 'Perumusan Teks Proklamasi',
        body: [
          'Dini hari 17 Agustus 1945, di ruang makan rumah Laksamana Maeda, Soekarno menuliskan konsep naskah Proklamasi. Kalimat pertama berasal dari Achmad Soebardjo, kalimat kedua dari Mohammad Hatta.',
          'Konsep itu dibacakan di depan para hadirin. Atas usul Sukarni, naskah cukup ditandatangani Soekarno dan Hatta atas nama bangsa Indonesia.',
        ],
        source: [SRC_SETNEG, SRC_HATTA],
      },
    },

    /* ================================================================== */
    /* BABAK 8 · 2/2: Ketik Kilat (Sayuti Melik)                          */
    /* ================================================================== */
    {
      id: 'ketik_naskah',
      babak: 'Babak 8 · 2/2',
      title: 'Ketik Sebelum Fajar',
      dateLabel: '17 Agustus 1945, menjelang subuh',
      location: PLACE.maeda.name,
      transitionIn: { kind: 'journal', caption: 'Jurnal terbuka di halaman baru. Jam dinding sudah hampir subuh.', stamp: '17 Agustus 1945 · menjelang subuh' },
      intro: [
        { kind: 'line', speaker: 'Soekarno', npcId: 'soekarno', text: 'Sayuti, ketik naskah ini. Cepat, sebelum fajar.' },
        { kind: 'journal', character: 'Sayuti Melik', text: 'Fajar hampir tiba, dan naskah ini belum diketik. Jari-jari Sayuti Melik sekarang milikmu.' },
        { kind: 'monolog', text: 'Ada beberapa kata yang harus kurapikan. Tanggalnya juga harus kutulis dengan cara Jepang.' },
      ],
      mission: 'Tekan tombol secepat mungkin. Naskah harus selesai sebelum matahari terbit!',
      outro: [
        { kind: 'line', speaker: 'Sukarni', npcId: 'sukarni', text: 'Rakyat sudah kami kumpulkan di Lapangan Ikada!' },
        { kind: 'line', speaker: 'Soekarno', npcId: 'soekarno', text: 'Untuk apa kita harus memancing-mancing insiden? Kita bacakan di rumahku saja, Pegangsaan Timur 56, pukul sepuluh pagi.', recorded: true },
        { kind: 'latar', art: 'typewriter', caption: 'Fajar', text: 'Kertas konsep tulisan tangan Soekarno hampir dibuang. Untung B.M. Diah memungut dan menyimpannya. Kini kertas itu dijaga di Arsip Nasional Republik Indonesia.' },
        { kind: 'monolog', text: 'Kertas yang hampir dibuang itu… nanti aku lihat di museum. Di balik kaca.' },
      ],
      quiz: {
        question: 'Mengapa Proklamasi tidak dibacakan di Lapangan Ikada?',
        options: ['Lapangannya sedang becek', 'Di sana ada tentara Jepang, Soekarno tidak mau memancing bentrokan', 'Karena terlalu jauh dari rumah Maeda'],
        answer: 1,
        explain: 'Tentara Jepang berjaga di Lapangan Ikada. Soekarno memilih rumahnya di Pegangsaan Timur 56 agar tidak terjadi insiden.',
      },
      consumes: ['konsep_naskah'],
      grants: [{ id: 'naskah_ketik', label: 'Naskah Proklamasi (ketikan)', icon: '📄' }],
      objective: 'Ketik naskah sebelum fajar, lalu temukan 3 perubahan.',
      playerName: 'Sayuti Melik',
      playerLook: withCharacterModel('sayuti', LOOK.sayuti),
      playerStart: [2.6, 0.8],
      size: [14, 10],
      theme: { outdoor: false, timeOfDay: 'dawn', floor: '#947252', wall: '#E2D8C4', trim: '#523826', lamps: [[0, -0.5], [4.0, -1.8], [0, 2.6]] },
      props: [
        { type: 'rug', position: [0, -0.5], color: '#8B2626' },
        { type: 'long_table', position: [0, -0.5] },
        { type: 'typewriter', position: [4.4, -3.1], rotation: -20 },
        { type: 'paper_stack', position: [3.4, -3.4] },
        { type: 'shelf', position: [-4.4, -4.3] },
        { type: 'plant', position: [-5.9, 3.8] },
      ],
      npcs: [
        { id: 'soekarno', name: 'Soekarno', position: [-2.35, -0.5], facing: 90, look: LOOK.soekarno },
        { id: 'hatta', name: 'Moh. Hatta', position: [-0.6, -2.0], facing: 0, look: LOOK.hatta },
        { id: 'sukarni', name: 'Sukarni', position: [-3.6, 2.2], facing: 140, look: LOOK.sukarni },
        { id: 'diah', name: 'B.M. Diah', position: [1.4, 2.6], facing: -150, look: LOOK.diah },
      ],
      mechanic: {
        type: 'typing_spam',
        target: { kind: 'point', position: [4.1, -2.3], label: 'Mesin Tik' },
        progressLabel: 'Ketikan',
        timeLimit: 22,
        charsPerPress: 4,
        text:
          'P R O K L A M A S I\n\nKami bangsa Indonesia dengan ini menjatakan Kemerdekaan Indonesia.\nHal-hal jang mengenai pemindahan kekoeasaan d.l.l., diselenggarakan dengan tjara saksama dan dalam tempo jang sesingkat-singkatnja.\n\nDjakarta, hari 17 boelan 8 tahoen 05\nAtas nama bangsa Indonesia.\nSoekarno/Hatta.',
        changes: [
          { before: 'tempoh', after: 'tempo', decoy: 'waktu' },
          { before: 'Wakil-wakil bangsa Indonesia', after: 'Atas nama bangsa Indonesia', decoy: 'Seluruh rakyat Indonesia' },
          { before: "Djakarta, 17 - 8 - '05", after: 'Djakarta, hari 17 boelan 8 tahoen 05', decoy: 'Djakarta, 17 Agustus 1945' },
        ],
      },
      controlHint: {
        mechanicId: 'typing_spam',
        mechanicName: 'Ketik Kilat',
        summary: 'Tekan tombol apa saja berulang-ulang.',
        pcInstruction: [['WASD', 'Ke Mesin Tik'], ['Tombol apa saja', 'Mengetik']],
        mobileInstruction: [['Joystick', 'Ke Mesin Tik'], ['Ketuk TIK!', 'Mengetik']],
      },
      historicalReading: {
        title: 'Naskah Proklamasi Diketik Sayuti Melik',
        body: [
          'Konsep tulisan tangan Soekarno diketik oleh Sayuti Melik dengan beberapa perubahan: kata “tempoh” menjadi “tempo”, “Wakil-wakil bangsa Indonesia” menjadi “Atas nama bangsa Indonesia” dengan nama Soekarno/Hatta, dan tanggal ditulis “hari 17 boelan 8 tahoen 05”. Tahun 05 adalah tahun Jepang 2605, sama dengan 1945.',
          'Soekarno menolak membacakan Proklamasi di Lapangan Ikada karena khawatir terjadi bentrokan dengan tentara Jepang. Pembacaan dipindah ke rumahnya di Pegangsaan Timur 56. Konsep tulisan tangan yang sempat dibuang diselamatkan B.M. Diah.',
        ],
        source: [SRC_SETNEG, 'Arsip Nasional Republik Indonesia (ANRI) — Koleksi Naskah Proklamasi 1945.'],
      },
    },

    /* ================================================================== */
    /* BABAK 9 · 1/2: Siapkan Upacara (Raka)                              */
    /* ================================================================== */
    {
      id: 'siapkan_upacara',
      babak: 'Babak 9 · 1/2',
      title: 'Pagi Jumat, 17 Agustus',
      dateLabel: 'Jumat, 17 Agustus 1945, pagi',
      location: PLACE.pegangsaanPagi.name,
      place: PLACE.pegangsaanPagi,
      transitionIn: { kind: 'dawn_window', caption: 'Langit di jendela rumah Maeda berubah dari gelap ke biru pucat, lalu kuning. Ayam mulai berkokok.', stamp: 'Jumat, 17 Agustus 1945' },
      intro: [
        { kind: 'latar', art: 'flag', caption: 'Pegangsaan Timur 56', text: 'Jumat pagi, 17 Agustus 1945. Orang-orang mulai berdatangan ke halaman rumah Bung Karno. Soekarno demam sejak semalam, tapi hari ini ia tidak boleh beristirahat.' },
        { kind: 'line', speaker: 'Fatmawati', npcId: 'fatmawati', text: 'Bendera ini kujahit dengan tangan. Ukurannya tidak sempurna, tapi warnanya merah dan putih.' },
        { kind: 'line', speaker: 'Fatmawati', npcId: 'fatmawati', text: 'Kau anak yang ikut ke Rengasdengklok, kan? Tolong bantu Pak Suhud. Tiangnya belum ada.' },
        { kind: 'line', speaker: 'Suhud', npcId: 'suhud', text: 'Tiang besi tidak ada. Pakai bambu dari belakang rumah saja.' },
      ],
      mission: 'Upacara dimulai pukul sepuluh. Tiga barang belum siap — kumpulkan dan bawa ke tiang!',
      outro: [
        { kind: 'latar', art: 'flag', caption: 'Pukul 10.00', text: 'Hatta datang beberapa menit sebelum acara. Soekarno keluar berpakaian putih. Semua diam.' },
        { kind: 'line', speaker: 'Soekarno', npcId: 'soekarno', text: 'Hanya bangsa yang berani mengambil nasib dalam tangan sendiri, akan dapat berdiri dengan kuatnya.', recorded: true },
        { kind: 'line', speaker: 'Soekarno', npcId: 'soekarno', text: 'Proklamasi. Kami bangsa Indonesia dengan ini menyatakan kemerdekaan Indonesia. Hal-hal yang mengenai pemindahan kekuasaan dan lain-lain diselenggarakan dengan cara saksama dan dalam tempo yang sesingkat-singkatnya.', recorded: true },
        { kind: 'line', speaker: 'Soekarno', npcId: 'soekarno', text: 'Jakarta, 17 Agustus 1945. Atas nama bangsa Indonesia, Soekarno–Hatta.', recorded: true },
      ],
      grants: [{ id: 'bendera_jahit', label: 'Bendera jahitan Fatmawati', icon: '🇮🇩' }],
      objective: 'Kumpulkan bambu, mikrofon, dan bendera, bawa ke tiang.',
      playerName: 'Raka',
      playerIsRaka: true,
      playerLook: withCharacterModel('raka', LOOK.raka),
      playerStart: [0.4, 4.2],
      size: [16, 12],
      theme: { outdoor: true, timeOfDay: 'day', floor: '#869463', wall: '#E3D6BE', trim: '#8E7A44' },
      props: [
        { type: 'house', position: [-4.6, -2.9] },
        { type: 'tree', position: [6.2, -4.0] },
        { type: 'tree', position: [6.3, 3.6] },
        { type: 'tree', position: [-6.3, 3.6] },
        { type: 'bamboo_cluster', position: [6.4, -0.4] },
        { type: 'gate', position: [0, -5.2] },
      ],
      npcs: [
        { id: 'fatmawati', name: 'Fatmawati', position: [-3.0, 0.25], facing: 50, look: LOOK.fatmawati },
        { id: 'wilopo', name: 'Wilopo', role: 'Pemasang mikrofon', position: [-1.6, 2.4], facing: 150, look: LOOK.sipil, barks: ['Mikrofonnya sudah siap. Mau kau bawa ke depan?'] },
        { id: 'suhud', name: 'Suhud', position: [2.7, -0.3], facing: -60, look: LOOK.sipil },
        { id: 'soekarno', name: 'Soekarno', position: [-1.85, -0.95], facing: 35, look: LOOK.soekarno },
        { id: 'hadirin_1', name: 'Hadirin', position: [-3.8, 3.0], facing: 145, decorative: true, look: LOOK.darwis },
        { id: 'hadirin_2', name: 'Hadirin', position: [3.8, 2.8], facing: -145, decorative: true, look: { shirt: '#E5DAC4', pants: '#5A4E42', hat: 'kerudung', hatColor: '#DDD0B8' } },
      ],
      mechanic: {
        type: 'collect_deliver',
        items: [
          { id: 'bambu', label: 'Tiang bambu', icon: '🎋', note: 'Sebatang bambu dari belakang rumah, cukup tinggi untuk tiang bendera.', source: { kind: 'floor', position: [5.2, 1.4] } },
          { id: 'mic', label: 'Mikrofon', icon: '🎙️', note: 'Wilopo: “Mikrofon ini dipinjam dari toko radio. Hati-hati, ya!”', source: { kind: 'npc', npcId: 'wilopo' } },
          { id: 'bendera', label: 'Bendera Merah Putih', icon: '🇮🇩', note: 'Fatmawati: “Jaga baik-baik. Ini bendera untuk hari ini.”', source: { kind: 'npc', npcId: 'fatmawati' } },
        ],
        deliverTo: { kind: 'point', position: [1.8, -1.2], label: 'Tiang Bendera' },
        progressLabel: 'Persiapan',
      },
      controlHint: {
        mechanicId: 'collect_deliver_ceremony',
        mechanicName: 'Siapkan Upacara',
        summary: 'Kumpulkan 3 barang, bawa ke tiang.',
        pcInstruction: [['WASD', 'Berjalan'], ['SPASI / E', 'Ambil & Taruh']],
        mobileInstruction: [['Joystick', 'Berjalan'], ['AKSI', 'Ambil & Taruh']],
      },
      historicalReading: {
        title: 'Persiapan di Pegangsaan Timur 56',
        body: [
          'Pagi hari 17 Agustus 1945, halaman rumah Soekarno di Jalan Pegangsaan Timur 56 dipersiapkan untuk upacara. Tiang bendera dibuat dari bambu, mikrofon dan pengeras suara dipasang, dan bendera Merah Putih yang dijahit Fatmawati disiapkan.',
          'Pukul 10.00, Soekarno didampingi Hatta membacakan teks Proklamasi Kemerdekaan Indonesia.',
        ],
        source: [SRC_SETNEG],
      },
    },

    /* ================================================================== */
    /* BABAK 9 · 2/2: Kibar Merah Putih (Latief)                          */
    /* ================================================================== */
    {
      id: 'kibar_merah_putih',
      babak: 'Babak 9 · 2/2',
      title: 'Kibar Merah Putih',
      dateLabel: 'Jumat, 17 Agustus 1945, 10.00',
      location: PLACE.pegangsaanPagi.name,
      transitionIn: { kind: 'journal', caption: 'Jurnal terbuka. Di halaman itu tergambar seorang prajurit PETA.', stamp: '17 Agustus 1945 · 10.00' },
      intro: [
        { kind: 'line', speaker: 'Soekarno', npcId: 'soekarno', text: 'Ibu Trimurti, silakan kibarkan bendera.' },
        { kind: 'line', speaker: 'S.K. Trimurti', text: 'Lebih baik seorang prajurit yang mengibarkannya, Bung.' },
        { kind: 'journal', character: 'Latief Hendraningrat', text: 'Tidak ada yang menyuruhnya maju. Ia maju sendiri. Kini giliranmu, Latief.' },
      ],
      mission: 'Tarik tali mengikuti irama. Bendera harus sampai di puncak tepat saat lagu selesai.',
      outro: [
        { kind: 'latar', art: 'photo', caption: 'Frans Mendur', text: 'Seorang fotografer, Frans Mendur, mengabadikan peristiwa ini. Foto-fotonya yang kita lihat di buku sejarah sampai hari ini.' },
        { kind: 'monolog', text: 'Foto itu. Aku pernah lihat foto itu di buku pelajaranku.' },
        { kind: 'line', speaker: 'Pemuda Barisan Pelopor', text: 'Bung! Kami terlambat! Tolong bacakan lagi Proklamasinya!' },
        { kind: 'line', speaker: 'Soekarno', npcId: 'soekarno', text: 'Proklamasi hanya diucapkan satu kali dan berlaku untuk selama-lamanya.', recorded: true },
        { kind: 'line', speaker: 'Utusan Jepang', text: 'Kami diutus untuk melarang Soekarno mengucapkan Proklamasi.', recorded: true },
        { kind: 'line', speaker: 'Soekarno', npcId: 'soekarno', text: 'Proklamasi sudah saya ucapkan.', recorded: true },
        { kind: 'latar', art: 'newspaper', caption: 'Hari-hari sesudahnya', text: 'Para pemuda, pelajar, dan wartawan menyebarkan berita Proklamasi ke seluruh negeri, meskipun Jepang mencoba menghalangi.' },
      ],
      quiz: {
        question: 'Siapa yang mengibarkan bendera Merah Putih pada 17 Agustus 1945?',
        options: ['Latief Hendraningrat dan Suhud', 'Laksamana Maeda', 'Sayuti Melik dan B.M. Diah'],
        answer: 0,
        explain: 'Bendera jahitan Fatmawati dikibarkan oleh Latief Hendraningrat, prajurit PETA, dibantu Suhud.',
      },
      consumes: ['bendera_jahit', 'naskah_ketik'],
      objective: 'Kibarkan Merah Putih mengikuti irama.',
      playerName: 'Latief Hendraningrat',
      playerLook: withCharacterModel('latief', LOOK.peta),
      playerStart: [0.4, 1.2],
      size: [16, 12],
      theme: { outdoor: true, timeOfDay: 'day', floor: '#869463', wall: '#E3D6BE', trim: '#8E7A44' },
      props: [
        { type: 'house', position: [-4.6, -2.9] },
        { type: 'microphone', position: [-1.45, -0.35] },
        { type: 'tree', position: [6.2, -4.0] },
        { type: 'tree', position: [6.3, 3.6] },
        { type: 'tree', position: [-6.3, 3.6] },
        { type: 'bamboo_cluster', position: [6.4, -0.4] },
        { type: 'gate', position: [0, -5.2] },
      ],
      npcs: [
        { id: 'soekarno', name: 'Soekarno', position: [-1.85, -0.95], facing: 35, look: LOOK.soekarno },
        { id: 'hatta', name: 'Moh. Hatta', position: [-0.8, -1.15], facing: 15, look: LOOK.hatta },
        { id: 'suhud', name: 'Suhud', position: [2.7, -0.3], facing: -60, look: LOOK.sipil },
        { id: 'fatmawati', name: 'Fatmawati', position: [-3.0, 0.25], facing: 50, look: LOOK.fatmawati },
        { id: 'hadirin_1', name: 'Hadirin', position: [-3.8, 3.0], facing: 145, decorative: true, look: { shirt: '#CFC0A3', pants: '#4A433B', hat: 'peci', hatColor: '#2A2522' } },
        { id: 'hadirin_2', name: 'Hadirin', position: [3.8, 2.8], facing: -145, decorative: true, look: { shirt: '#E5DAC4', pants: '#5A4E42', hat: 'kerudung', hatColor: '#DDD0B8' } },
        { id: 'hadirin_3', name: 'Hadirin', position: [4.6, 0.6], facing: -105, decorative: true, look: { shirt: '#A89B82', pants: '#423C34', hat: 'headband' } },
      ],
      mechanic: { type: 'rhythm_action', polePosition: [1.8, -0.8], beatsRequired: 6, speed: 0.85, zoneWidth: 0.24, progressLabel: 'Bendera' },
      controlHint: {
        mechanicId: 'rhythm_action',
        mechanicName: 'Kibar Merah Putih',
        summary: 'Tekan tombol tepat di zona hijau.',
        pcInstruction: [['WASD', 'Dekati tiang'], ['Spasi / E', 'Mulai, lanjut, atau ketuk di zona hijau'], ['Esc', 'Jeda dan berjalan lagi']],
        mobileInstruction: [['Joystick', 'Dekati tiang'], ['Aksi', 'Mulai, lanjut, atau ketuk di zona hijau'], ['Jeda', 'Berjalan lagi']],
      },
      historicalReading: {
        title: 'Pembacaan Proklamasi dan Pengibaran Bendera',
        body: [
          'Pada hari Jumat, 17 Agustus 1945 pukul 10.00, di halaman rumah Jalan Pegangsaan Timur 56, Soekarno didampingi Hatta membacakan teks Proklamasi. Sesudahnya, bendera Merah Putih jahitan Fatmawati dikibarkan oleh Latief Hendraningrat dibantu Suhud, diiringi lagu Indonesia Raya yang dinyanyikan hadirin.',
          'Peristiwa itu diabadikan oleh fotografer Frans Mendur. Berita Proklamasi kemudian disebarkan oleh para pemuda dan wartawan ke seluruh penjuru negeri.',
        ],
        source: [SRC_SETNEG, SRC_SNI],
      },
    },

    /* ================================================================== */
    /* EPILOG: Diucapkan Satu Kali                                        */
    /* ================================================================== */
    {
      id: 'epilog_museum',
      babak: 'Epilog',
      era: 'now',
      title: 'Diucapkan Satu Kali',
      dateLabel: 'Masa kini',
      location: PLACE.museum.name,
      transitionIn: { kind: 'timewarp_forward', caption: 'Tik… tik… ting! Warna sepia memudar. Angka tahun berputar maju.', stamp: 'Kembali ke masa kini' },
      intro: [
        { kind: 'latar', art: 'typewriter', caption: 'Ruang pengetikan museum', text: '{nama} berdiri lagi di ruang pengetikan museum. Kertas di mesin tik replika kini bertuliskan: “Terima kasih sudah menyaksikan.”' },
        { kind: 'line', speaker: 'Pemandu Museum', npcId: 'pemandu', text: 'Nah, ini dia! Dari tadi dicari teman-temanmu. Sudah ketemu jawabannya? Kenapa naskahnya ditulis di rumah orang Jepang?' },
        { kind: 'line', speaker: '{nama}', text: 'Sudah, Bu. Hotelnya menolak rapat malam-malam, dan Laksamana Maeda menawarkan rumahnya yang aman.' },
        { kind: 'line', speaker: 'Pemandu Museum', npcId: 'pemandu', text: 'Wah! Kamu seperti melihatnya sendiri.' },
        { kind: 'monolog', text: 'Memang.' },
      ],
      quiz: {
        question: 'Menurutmu, apa yang terjadi kalau pemuda tidak mendesak? Dan kalau golongan tua tidak berhati-hati?',
        options: [
          'Proklamasi bisa tertunda lama',
          'Bisa terjadi bentrokan dan banyak nyawa melayang',
          'Keduanya berperan penting',
        ],
        answer: -1,
        explain: 'Tidak ada jawaban yang salah. Tanpa keberanian pemuda, Proklamasi bisa tertunda. Tanpa kehati-hatian golongan tua, banyak nyawa bisa melayang. Keduanya berperan.',
      },
      objective: 'Kembali ke masa kini.',
      playerName: 'Raka',
      playerIsRaka: true,
      playerLook: withCharacterModel('raka', LOOK.raka),
      playerStart: [3.0, -1.0],
      size: [14, 10],
      theme: { outdoor: false, timeOfDay: 'day', floor: '#B79E7F', wall: '#F1EBDF', trim: '#6E5A44', lamps: [[-3, -1.5], [3, -1.5]] },
      props: [
        { type: 'rug', position: [-1.2, -1.4], color: '#7A3B32' },
        { type: 'long_table', position: [-1.2, -1.4] },
        { type: 'typewriter', position: [4.6, -3.2], rotation: -20 },
        { type: 'shelf', position: [-4.6, -4.2] },
        { type: 'plant', position: [-5.9, 3.8] },
        { type: 'plant', position: [5.9, 3.8] },
      ],
      npcs: [
        { id: 'patung_1', name: 'Patung Soekarno', position: [-2.6, -2.5], facing: 20, decorative: true, look: LOOK.patung },
        { id: 'patung_2', name: 'Patung Hatta', position: [0.2, -2.5], facing: -20, decorative: true, look: LOOK.patung },
        { id: 'pemandu', name: 'Pemandu Museum', position: [2.0, 0.4], facing: -150, look: LOOK.pemandu },
        { id: 'teman_1', name: 'Teman sekelas', position: [-4.6, 2.8], facing: 120, decorative: true, look: LOOK.teman },
      ],
      mechanic: { type: 'cutscene_only', progressLabel: 'Epilog' },
      controlHint: {
        mechanicId: 'cutscene_only',
        mechanicName: 'Epilog',
        summary: 'Kembali ke masa kini.',
        pcInstruction: [['SPASI', 'Lanjut']],
        mobileInstruction: [['Ketuk', 'Lanjut']],
      },
      historicalReading: {
        title: 'Proklamasi Hanya Diucapkan Satu Kali',
        body: [
          'Golongan muda ingin merdeka secepatnya. Golongan tua ingin merdeka dengan perhitungan matang. Perbedaan itu berujung pada Peristiwa Rengasdengklok, lalu kesepakatan yang melahirkan Proklamasi Kemerdekaan pada 17 Agustus 1945.',
          'Tempat-tempat dalam kisah ini masih bisa dikunjungi: Museum Perumusan Naskah Proklamasi, Museum Gedung Joang ’45, Rumah Sejarah Rengasdengklok, Monumen Kebulatan Tekad, dan Taman Proklamasi.',
        ],
        source: [SRC_SETNEG, SRC_SNI, SRC_HATTA],
      },
    },
  ],
};

/**
 * Tambahkan shot pembuka (kamera menyapu ruangan dari samping, bukan dari atas)
 * di awal cutscene setiap babak yang belum punya adegan kamera sendiri.
 */
function withEstablishingShots(event: HistoricalEvent): HistoricalEvent {
  return {
    ...event,
    rooms: event.rooms.map((room) => {
      if (!room.intro?.length || room.intro.some((st) => st.kind === 'shot')) return room;
      const [w, d] = room.size;
      const establishing: CutsceneStep = {
        kind: 'shot',
        caption: room.place?.name ?? room.location,
        hold: 3.2,
        camera: {
          from: [-w * 0.42, room.theme.outdoor ? 2.4 : 1.9, d * 0.5],
          to: [w * 0.18, room.theme.outdoor ? 3.2 : 2.6, d * 0.42],
          look: [0, 0.9, -d * 0.12],
          lookTo: [w * 0.05, 0.7, -d * 0.2],
          duration: 3.4,
        },
      };
      return { ...room, intro: [establishing, ...room.intro] };
    }),
  };
}

export const rengasdengklok = withEstablishingShots(RAW_EVENT);

import type { CharacterLook, HistoricalEvent } from '../types';

/* Palet tokoh ikonik bergaya Cute Blocky Chibi */
const LOOK = {
  pemuda: { shirt: '#EFE8D8', pants: '#4E433A', hat: 'headband' } satisfies CharacterLook,
  peta: { shirt: '#5E6B45', pants: '#4B5538', hat: 'peta_cap', hatColor: '#5E6B45' } satisfies CharacterLook,
  diah: { shirt: '#E5DAC4', pants: '#3E3630', hat: 'blangkon', hatColor: '#6E4E34', accessory: 'tie' } satisfies CharacterLook,
  soekarno: {
    shirt: '#F4EFE4',
    pants: '#E6DFCE',
    hat: 'peci',
    hatColor: '#221E1B',
    accessory: 'glasses_tie',
  } satisfies CharacterLook,
  hatta: {
    shirt: '#DCD2BC',
    pants: '#6A5E4E',
    hat: 'peci',
    hatColor: '#221E1B',
    accessory: 'glasses_tie',
  } satisfies CharacterLook,
  soebardjo: {
    shirt: '#5A463B',
    pants: '#3E332C',
    hat: 'peci',
    hatColor: '#221E1B',
    accessory: 'tie',
  } satisfies CharacterLook,
  fatmawati: {
    shirt: '#E8DCC6',
    pants: '#6A4E3B',
    hat: 'kerudung',
    hatColor: '#F3EBD8',
  } satisfies CharacterLook,
};

/**
 * Peristiwa Rengasdengklok (14–17 Agustus 1945) — 6 Stage Diorama Minimalis.
 * Teks UI ringkas; narasi sejarah lengkap bersumber hanya berada di `historicalReading`.
 */
export const rengasdengklok: HistoricalEvent = {
  slug: 'rengasdengklok-1945',
  title: 'Peristiwa Rengasdengklok',
  year: '1945',
  period: '14–17 Agustus 1945',
  description: 'Enam babak kronologis menuju Proklamasi Kemerdekaan Indonesia 1945.',
  rooms: [
    /* ================================================================== */
    /* ROOM 1: Kantor Berita Domei                                        */
    /* ================================================================== */
    {
      id: 'domei',
      title: 'Kantor Domei',
      dateLabel: '14–15 Agu 1945',
      location: 'Kantor Berita Domei, Jakarta',
      objective: 'Setel radio tanpa terlihat patroli.',
      playerName: 'Wikana',
      playerLook: LOOK.pemuda,
      playerStart: [0, 3.6],
      size: [14, 10],
      theme: {
        outdoor: false,
        timeOfDay: 'night',
        floor: '#9A7F62',
        wall: '#D8CCB4',
        trim: '#62422B',
        lamps: [
          [-3.4, -1.6],
          [3.4, -1.6],
          [0, 2.0],
        ],
      },
      props: [
        { type: 'rug', position: [0, 0.2], color: '#8B2626' },
        // Dua lemari ikonik untuk berlindung dari patroli
        { type: 'cabinet', position: [-2.3, -1.5] },
        { type: 'cabinet', position: [2.3, -1.5] },
        { type: 'desk', position: [-4.9, 2.3] },
        { type: 'desk', position: [4.9, 2.3] },
        { type: 'plant', position: [-5.9, -3.6] },
        { type: 'plant', position: [5.9, -3.6] },
      ],
      npcs: [
        {
          id: 'sjahrir',
          name: 'Sutan Sjahrir',
          position: [-1.8, -3.3],
          facing: 65,
          look: { shirt: '#DED4BE', pants: '#3E3832', hat: 'none', accessory: 'glasses' },
        },
      ],
      guards: [
        {
          id: 'domei_guard',
          path: [
            [-4.6, -0.2],
            [4.6, -0.2],
          ],
          speed: 1.55,
          viewDistance: 4.5,
          viewAngle: 64,
          pause: 1.5,
        },
      ],
      mechanic: {
        type: 'stealth_tune',
        radioPosition: [0, -3.1],
        tuneDuration: 4.0,
        progressLabel: 'Sinyal BBC',
      },
      controlHint: {
        mechanicId: 'stealth_tune',
        mechanicName: 'Sadap Radio',
        summary: 'Hindari patroli, setel radio tabung.',
        pcInstruction: [
          ['WASD', 'Mengendap'],
          ['Tahan SPASI', 'Setel Radio'],
        ],
        mobileInstruction: [
          ['Joystick', 'Mengendap'],
          ['Tahan AKSI', 'Setel Radio'],
        ],
      },
      historicalReading: {
        title: 'Berita Kekalahan Jepang dari Sekutu',
        body: [
          'Pada 14 Agustus 1945, Jepang menyerah tanpa syarat kepada Sekutu setelah pengeboman Hiroshima dan Nagasaki. Sutan Sjahrir bersama para pemuda yang bekerja di kantor berita Domei berhasil menyadap siaran radio BBC London secara sembunyi-sembunyi dan mengetahui bahwa terjadi kekosongan kekuasaan (vacuum of power) di Indonesia.',
        ],
        source: [
          'Poesponegoro, Marwati Djoened & Nugroho Notosusanto. Sejarah Nasional Indonesia Jilid VI. Balai Pustaka.',
        ],
      },
    },

    /* ================================================================== */
    /* ROOM 2: Lembaga Bakteriologi Pegangsaan                            */
    /* ================================================================== */
    {
      id: 'pegangsaan_malam',
      title: 'Pegangsaan',
      dateLabel: '15 Agu 1945',
      location: 'Lembaga Bakteriologi, Pegangsaan Timur',
      objective: 'Kumpulkan 3 argumen & serahkan.',
      playerName: 'Wikana',
      playerLook: LOOK.pemuda,
      playerStart: [0, 3.6],
      size: [14, 10],
      theme: {
        outdoor: false,
        timeOfDay: 'night',
        floor: '#A99E8B',
        wall: '#E0D6C4',
        trim: '#625648',
        lamps: [
          [-3.2, -1.2],
          [3.2, -1.2],
          [0, 2.4],
        ],
      },
      props: [
        { type: 'lab_bench', position: [-5.6, -0.8], rotation: 90 },
        { type: 'lab_bench', position: [5.6, -0.8], rotation: 90 },
        { type: 'table', position: [-4.8, 3.0] },
        { type: 'table', position: [4.8, 3.0] },
        { type: 'plant', position: [-5.8, -3.9] },
        { type: 'plant', position: [5.8, -3.9] },
      ],
      npcs: [
        { id: 'soekarno', name: 'Soekarno', position: [-0.9, -3.0], facing: 10, look: LOOK.soekarno },
        { id: 'hatta', name: 'Moh. Hatta', position: [0.9, -3.0], facing: -10, look: LOOK.hatta },
        {
          id: 'darwis',
          name: 'Darwis',
          position: [-3.7, 3.4],
          facing: 135,
          look: { shirt: '#CFC0A3', pants: '#4A433B', hat: 'none' },
        },
        {
          id: 'chaerul',
          name: 'Chaerul Saleh',
          position: [3.7, 3.4],
          facing: -135,
          look: { shirt: '#C4B79E', pants: '#3E3934', hat: 'peci', hatColor: '#2A2522' },
        },
      ],
      mechanic: {
        type: 'collect_deliver',
        items: [
          { id: 'arg_vacuum', label: 'Vacuum of Power', source: { kind: 'floor', position: [-3.2, 1.5] } },
          { id: 'arg_no_ppki', label: 'Tanpa PPKI', source: { kind: 'floor', position: [3.2, 1.5] } },
          { id: 'arg_segera', label: 'Proklamasi Segera', source: { kind: 'floor', position: [0, -0.5] } },
        ],
        deliverTo: { kind: 'npc', npcId: 'soekarno' },
        hazards: {
          label: 'Keraguan',
          count: 3,
          speed: 2.0,
          radius: 0.55,
        },
        progressLabel: 'Argumen',
      },
      controlHint: {
        mechanicId: 'collect_deliver_dodge',
        mechanicName: 'Kumpul Argumen',
        summary: 'Hindari keraguan, serahkan 3 argumen.',
        pcInstruction: [
          ['WASD', 'Ambil & Hindar'],
          ['SPASI / E', 'Serahkan'],
        ],
        mobileInstruction: [
          ['Joystick', 'Ambil & Hindar'],
          ['AKSI', 'Serahkan'],
        ],
      },
      historicalReading: {
        title: 'Perbedaan Pandangan Golongan Muda dan Golongan Tua',
        body: [
          'Golongan Muda (Wikana, Darwis, Chaerul Saleh) mendesak Soekarno dan Mohammad Hatta agar segera memproklamasikan kemerdekaan tanpa menunggu persetujuan PPKI bentukan Jepang. Sebaliknya, Golongan Tua menginginkan proklamasi diputuskan melalui sidang PPKI untuk menghindari bentrokan bersenjata dengan tentara Jepang yang masih bersenjata lengkap di Jakarta.',
        ],
        source: ['Ricklefs, M.C. Sejarah Indonesia Modern 1200–2008. Serambi Ilmu Semesta.'],
      },
    },

    /* ================================================================== */
    /* ROOM 3: Perjalanan Menuju Rengasdengklok                           */
    /* ================================================================== */
    {
      id: 'perjalanan_rengasdengklok',
      title: 'Jalan Karawang',
      dateLabel: '16 Agu 1945 Dini Hari',
      location: 'Jalan Menuju Rengasdengklok',
      objective: 'Kawal Soekarno-Hatta ke gerbang aman.',
      playerName: 'Shodanco Singgih',
      playerLook: LOOK.peta,
      playerStart: [-5.3, 4.1],
      size: [16, 12],
      theme: {
        outdoor: true,
        timeOfDay: 'dawn',
        floor: '#6A6355',
        wall: '#524B40',
        trim: '#8E7A44',
        lamps: [
          [-6.0, 4.0],
          [0.4, 3.6],
          [6.0, -1.8],
        ],
      },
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
        {
          id: 'sukarni',
          name: 'Sukarni',
          position: [2.3, -4.5],
          facing: -30,
          look: { shirt: '#D0C1A4', pants: '#4A433B', hat: 'headband' },
        },
      ],
      guards: [
        {
          id: 'road_guard_1',
          path: [
            [-0.4, 0.6],
            [-0.4, 3.6],
          ],
          speed: 1.45,
          viewDistance: 4.5,
          viewAngle: 60,
          pause: 1.6,
        },
        {
          id: 'road_guard_2',
          path: [
            [3.5, -2.2],
            [-2.4, -2.2],
          ],
          speed: 1.5,
          viewDistance: 4.5,
          viewAngle: 60,
          pause: 1.6,
        },
      ],
      mechanic: {
        type: 'stealth_escort',
        escortNpcIds: ['soekarno', 'hatta'],
        exitZone: { position: [0, -4.3], radius: 1.75 },
        stoneCooldown: 2.5,
        progressLabel: 'Pengawalan',
      },
      controlHint: {
        mechanicId: 'stealth_escort',
        mechanicName: 'Kawal Senyap',
        summary: 'Alihkan penjaga, kawal ke gerbang hijau.',
        pcInstruction: [
          ['WASD', 'Kawal Rombongan'],
          ['F', 'Lempar Batu'],
        ],
        mobileInstruction: [
          ['Joystick', 'Kawal Rombongan'],
          ['Tombol Batu', 'Lempar Batu'],
        ],
      },
      historicalReading: {
        title: 'Pengamanan Soekarno-Hatta ke Rengasdengklok',
        body: [
          'Pada pukul 03.00 WIB tanggal 16 Agustus 1945, Golongan Muda yang dipimpin Sukarni, Wikana, dan Shodanco Singgih membawa Soekarno, Fatmawati, Guntur, serta Mohammad Hatta keluar dari Jakarta menuju Rengasdengklok, Karawang. Lokasi ini dipilih karena terpencil dan berada di bawah kendali garnisun tentara PETA setempat.',
        ],
        source: ['Hatta, Mohammad. Untuk Negeriku: Sebuah Otobiografi. Penerbit Buku Kompas.'],
      },
    },

    /* ================================================================== */
    /* ROOM 4: Rumah Djiaw Kie Siong                                      */
    /* ================================================================== */
    {
      id: 'rumah_djiaw_kie_siong',
      title: 'Rumah Djiaw Kie Siong',
      dateLabel: '16 Agu 1945 Sore',
      location: 'Rengasdengklok, Karawang',
      objective: 'Ambil jaminan, sambut Soebardjo, sepakati.',
      playerName: 'Wikana',
      playerLook: LOOK.pemuda,
      playerStart: [0, 3.6],
      size: [14, 10],
      theme: {
        outdoor: false,
        timeOfDay: 'dusk',
        floor: '#B2936F',
        wall: '#DFCFAF',
        trim: '#6E4B32',
        lamps: [
          [-3.2, -1.8],
          [3.2, -1.8],
          [0, 1.8],
        ],
      },
      props: [
        { type: 'rug', position: [0, -0.6], color: '#8B2626' },
        { type: 'long_table', position: [0, -0.6] },
        { type: 'bed', position: [-5.1, -3.0] },
        { type: 'table', position: [5.0, -2.5] },
        { type: 'plant', position: [-5.8, 3.8] },
        { type: 'plant', position: [5.8, 3.8] },
      ],
      npcs: [
        { id: 'subeno', name: 'Chudanco Subeno', position: [-4.2, 2.2], facing: 60, look: LOOK.peta },
        {
          id: 'soebardjo',
          name: 'A. Soebardjo',
          position: [4.8, 3.8],
          facing: -120,
          hiddenUntilArrival: true,
          look: LOOK.soebardjo,
        },
        { id: 'soekarno', name: 'Soekarno', position: [-1.0, -2.0], facing: 0, look: LOOK.soekarno },
        { id: 'hatta', name: 'Moh. Hatta', position: [1.0, -2.0], facing: 0, look: LOOK.hatta },
        { id: 'fatmawati', name: 'Fatmawati', position: [-3.4, -2.7], facing: 50, look: LOOK.fatmawati },
        {
          id: 'djiaw',
          name: 'Djiaw Kie Siong',
          position: [4.3, -1.1],
          facing: -70,
          look: { shirt: '#9A8870', pants: '#4F463D', hat: 'none' },
        },
      ],
      mechanic: {
        type: 'collect_deliver',
        items: [
          {
            id: 'jaminan_peta',
            label: 'Jaminan PETA',
            source: { kind: 'npc', npcId: 'subeno' },
          },
        ],
        arrival: {
          npcId: 'soebardjo',
          from: [4.8, 3.9],
          to: [2.8, 1.9],
          message: 'Achmad Soebardjo tiba dari Jakarta!',
        },
        deliverTo: {
          kind: 'point',
          position: [0, 0.85],
          label: 'Satukan Kesepakatan',
        },
        progressLabel: 'Kesepakatan',
      },
      controlHint: {
        mechanicId: 'collect_deliver_persuasion',
        mechanicName: 'Perundingan',
        summary: 'Ikuti penanda emas untuk menyatukan kesepakatan.',
        pcInstruction: [
          ['WASD', 'Dekati Tokoh'],
          ['SPASI / E', 'Ambil & Sepakati'],
        ],
        mobileInstruction: [
          ['Joystick', 'Dekati Tokoh'],
          ['AKSI', 'Ambil & Sepakati'],
        ],
      },
      historicalReading: {
        title: 'Kesepakatan di Rumah Djiaw Kie Siong',
        body: [
          'Di rumah milik petani keturunan Tionghoa, Djiaw Kie Siong, perundingan berlangsung alot hingga Achmad Soebardjo tiba dari Jakarta pada sore hari. Soebardjo memberikan jaminan dengan nyawanya sendiri bahwa Proklamasi Kemerdekaan akan diumumkan keesokan harinya, 17 Agustus 1945, selambat-lambatnya pukul 12.00 WIB.',
        ],
        source: [
          'Anderson, Benedict. Revoloesi Pemoeda: Pendudukan Jepang dan Perlawanan di Jawa 1944–1946. Marjin Kiri.',
        ],
      },
    },

    /* ================================================================== */
    /* ROOM 5: Rumah Laksamana Tadashi Maeda                              */
    /* ================================================================== */
    {
      id: 'rumah_maeda',
      title: 'Rumah Maeda',
      dateLabel: '16–17 Agu 1945 Malam',
      location: 'Jl. Imam Bonjol No. 1, Jakarta',
      objective: 'Himpun 3 rumusan & ketik naskah.',
      playerName: 'B.M. Diah',
      playerLook: LOOK.diah,
      playerStart: [0, 3.6],
      size: [14, 10],
      theme: {
        outdoor: false,
        timeOfDay: 'night',
        floor: '#947252',
        wall: '#E2D8C4',
        trim: '#523826',
        lamps: [
          [0, -0.5],
          [-4.0, -1.8],
          [4.0, -1.8],
          [0, 2.6],
        ],
      },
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
        {
          id: 'sayuti',
          name: 'Sayuti Melik',
          position: [4.2, -2.0],
          facing: 170,
          look: { shirt: '#D2C8B2', pants: '#463F38', hat: 'none', accessory: 'glasses' },
        },
        {
          id: 'maeda',
          name: 'Laks. Maeda',
          position: [-4.8, 0.7],
          facing: 75,
          look: { shirt: '#EFEAE0', pants: '#E0DACA', hat: 'army_cap', hatColor: '#EFEAE0' },
        },
      ],
      mechanic: {
        type: 'puzzle_assemble',
        pieces: [
          {
            id: 'kalimat_1',
            fromNpcId: 'soebardjo',
            order: 0,
            text: 'Kami bangsa Indonesia dengan ini menjatakan Kemerdekaan Indonesia.',
          },
          {
            id: 'kalimat_2',
            fromNpcId: 'hatta',
            order: 1,
            text: 'Hal-hal jang mengenai pemindahan kekoeasaan d.l.l., diselenggarakan dengan tjara saksama dan dalam tempo jang sesingkat-singkatnja.',
          },
          {
            id: 'kalimat_3',
            fromNpcId: 'soekarno',
            order: 2,
            text: 'Djakarta, hari 17 boelan 8 tahoen 05 — Atas nama bangsa Indonesia: Soekarno/Hatta.',
          },
        ],
        assembleNpcId: 'sayuti',
        progressLabel: 'Naskah',
      },
      controlHint: {
        mechanicId: 'puzzle_assemble',
        mechanicName: 'Susun Naskah',
        summary: 'Ambil 3 kalimat, susun di mesin tik.',
        pcInstruction: [
          ['WASD', 'Hampiri Perumus'],
          ['SPASI / E', 'Ambil & Ketik'],
        ],
        mobileInstruction: [
          ['Joystick', 'Hampiri Perumus'],
          ['AKSI', 'Ambil & Ketik'],
        ],
      },
      historicalReading: {
        title: 'Perumusan Teks Proklamasi',
        body: [
          'Rombongan kembali ke Jakarta dan berkumpul di kediaman Laksamana Muda Tadashi Maeda di Jalan Imam Bonjol No. 1 karena dianggap aman dari pengawasan Angkatan Darat Jepang (Rikugun). Di ruang makan rumah tersebut, Soekarno, Hatta, dan Soebardjo merumuskan naskah Proklamasi yang kemudian diketik ulang oleh Sayuti Melik dengan beberapa penyempurnaan ejaan.',
        ],
        source: ['Arsip Nasional Republik Indonesia (ANRI) — Koleksi Naskah Proklamasi 1945.'],
      },
    },

    /* ================================================================== */
    /* ROOM 6: Jl. Pegangsaan Timur No. 56                                */
    /* ================================================================== */
    {
      id: 'pegangsaan_timur_56',
      title: 'Pegangsaan Timur 56',
      dateLabel: '17 Agu 1945, 10.00',
      location: 'Halaman Rumah Soekarno, Jakarta',
      objective: 'Kibarkan Merah Putih sesuai ritme.',
      playerName: 'Latief Hendraningrat',
      playerLook: LOOK.peta,
      playerStart: [0.4, 4.2],
      size: [16, 12],
      theme: {
        outdoor: true,
        timeOfDay: 'day',
        floor: '#869463',
        wall: '#E3D6BE',
        trim: '#8E7A44',
      },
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
        {
          id: 'suhud',
          name: 'Suhud',
          position: [2.7, -0.3],
          facing: -60,
          look: { shirt: '#DDD3BE', pants: '#4B443B', hat: 'peci', hatColor: '#2A2522' },
        },
        { id: 'fatmawati', name: 'Fatmawati', position: [-3.0, 0.25], facing: 50, look: LOOK.fatmawati },
        // Hadirin upacara (minimalis)
        {
          id: 'hadirin_1',
          name: 'Hadirin',
          position: [-3.8, 3.0],
          facing: 145,
          decorative: true,
          look: { shirt: '#CFC0A3', pants: '#4A433B', hat: 'peci', hatColor: '#2A2522' },
        },
        {
          id: 'hadirin_2',
          name: 'Hadirin',
          position: [3.8, 2.8],
          facing: -145,
          decorative: true,
          look: { shirt: '#E5DAC4', pants: '#5A4E42', hat: 'kerudung', hatColor: '#DDD0B8' },
        },
        {
          id: 'hadirin_3',
          name: 'Hadirin',
          position: [4.6, 0.6],
          facing: -105,
          decorative: true,
          look: { shirt: '#A89B82', pants: '#423C34', hat: 'headband' },
        },
      ],
      mechanic: {
        type: 'rhythm_action',
        polePosition: [1.8, -0.8],
        beatsRequired: 6,
        speed: 0.85,
        zoneWidth: 0.24,
        progressLabel: 'Bendera',
      },
      controlHint: {
        mechanicId: 'rhythm_action',
        mechanicName: 'Kibar Merah Putih',
        summary: 'Tekan tombol tepat di zona hijau.',
        pcInstruction: [
          ['WASD', 'Dekati Tiang'],
          ['SPASI / E', 'Ketuk Zona Hijau'],
        ],
        mobileInstruction: [
          ['Joystick', 'Dekati Tiang'],
          ['AKSI', 'Ketuk Zona Hijau'],
        ],
      },
      historicalReading: {
        title: 'Pembacaan Proklamasi Kemerdekaan Indonesia',
        body: [
          'Pada hari Jumat, 17 Agustus 1945 pukul 10.00 WIB, di halaman rumah Soekarno di Jalan Pegangsaan Timur No. 56, Jakarta, teks Proklamasi dibacakan oleh Soekarno didampingi Mohammad Hatta. Acara dilanjutkan dengan pengibaran bendera Merah Putih jahitan Fatmawati oleh Latief Hendraningrat dan Suhud, diiringi lagu Indonesia Raya.',
        ],
        source: ['Sekretariat Negara Republik Indonesia. 30 Tahun Indonesia Merdeka (1945–1949).'],
      },
    },
  ],
};

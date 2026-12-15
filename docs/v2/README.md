# Arsip Sejarah 3D — Versi 2 (Rengasdengklok)

Versi 2 menjalankan rencana di dokumen **Rencana Cutscene & Stage — Rengasdengklok v2**: Raka (nama pemain) adalah tokoh rekaan dari masa kini yang terlempar ke Agustus 1945. Raka menyaksikan peristiwanya, dan di beberapa babak pemain berganti memainkan tokoh asli.

## Alur permainan

Peristiwa kini terdiri dari **13 bagian**: Prolog, Babak 1–9 (babak 8 dan 9 masing-masing dua bagian), dan Epilog.

| Bagian | Tempat | Dimainkan | Minigame |
| --- | --- | --- | --- |
| Prolog | Museum Perumusan Naskah Proklamasi (masa kini) | Raka | Jelajah museum |
| 1. Radio Terlarang | Asrama Menteng 31 | Raka | Sadap Radio (`stealth_tune`) |
| 2. Rapat Para Pemuda | Lembaga Bakteriologi | Raka | Kurir Alasan (`collect_deliver`) |
| 3. Malam Panas di Pegangsaan 56 | Rumah Bung Karno | Wikana | Pilih Kalimat (`dialogue_choice`) |
| 4. Berangkat Sebelum Subuh | Jalan ke Rengasdengklok | Shodancho Singgih | Kawal Senyap (`stealth_escort`) |
| 5. Sehari di Rengasdengklok | Rumah Djiauw Kie Siong | Raka | Rumah yang Dipinjamkan (`collect_deliver`) |
| 6. Jaminan Nyawa | Gedung Chuo Sangi-In, Pejambon | Achmad Soebardjo | Meja Perundingan (`dialogue_choice` + meter) |
| 7. Pintu-pintu yang Tertutup | Hotel Des Indes (lewat telepon) | Raka | Papan Operator (`switchboard`) |
| 8 · 1/2 Malam di Rumah Maeda | Rumah Laksamana Maeda | Raka | Susun Naskah (`puzzle_assemble`) |
| 8 · 2/2 Ketik Sebelum Fajar | Rumah Laksamana Maeda | Sayuti Melik | Ketik Kilat (`typing_spam`) |
| 9 · 1/2 Pagi Jumat, 17 Agustus | Pegangsaan Timur 56 | Raka | Siapkan Upacara (`collect_deliver`) |
| 9 · 2/2 Kibar Merah Putih | Pegangsaan Timur 56 | Latief Hendraningrat | Ritme (`rhythm_action`) |
| Epilog | Museum (masa kini) | Raka | Hanya cutscene + renungan |

Setiap bagian berjalan dengan urutan yang sama:

1. **Transisi** dari babak sebelumnya (jembatan suara, lampu jalan, jam dinding, peta berjalan, layar terbelah, matahari terbenam, pintu, fajar di jendela, foto, atau perjalanan waktu).
2. **Kartu tempat**: nama, alamat, waktu, pin di peta mini, dan keadaan tempat itu **sekarang**.
3. **Cutscene pembuka**: cutscene latar (narasi layar penuh berilustrasi) dan cutscene dialog (kotak dialog di atas adegan 3D, mulut tokoh bergerak).
4. **Pembuka misi**: kalimat ajakan yang berbeda setiap babak.
5. **Minigame**.
6. **Cutscene sesudah misi** dan **kuis Jurnal**.
7. **Arsip sejarah** dengan sumber, lalu lanjut ke babak berikutnya.

Kalimat bertanda ★ di dialog tercatat dalam sumber sejarah.

## Fitur baru

- **Nama pemain** diisi di lobby dan menggantikan "Raka" di semua dialog (`{nama}` di data).
- **Jurnal** (tombol gulungan di HUD): misi saat ini, galeri kartu tempat yang sudah dikunjungi, dan bintang per babak.
- **Bintang**: 1 untuk selesai, +1 tanpa kesalahan (tidak ketahuan, tidak salah pilih), +1 kuis benar di percobaan pertama. Rekap di layar akhir, bersama daftar tempat yang masih bisa dikunjungi.
- **Nuansa sepia** untuk adegan tahun 1945; museum masa kini berwarna penuh.
- **Tiga minigame baru**: debat/perundingan, papan operator telepon, dan ketik kilat.
- Babak "Kantor Domei" di v1 diganti Asrama Menteng 31, karena peran Domei baru ada sesudah Proklamasi.

## Struktur kode yang ditambahkan

```
src/
  data/
    mapPoints.ts                 # posisi pin peta mini
    types.ts                     # + CutsceneStep, PlaceCard, TransitionDef, QuizDef, mekanik baru
    events/rengasdengklok.ts     # 13 bagian lengkap dengan cutscene & kuis
  store/useGameStore.ts          # + playerName, seqQueue (urutan sajian), skor, jurnal
  components/
    3d/mechanics/ModalTriggerMechanic.tsx   # dekati target → buka minigame layar; cutscene_only
    ui/story/                    # SequenceOverlay, TransitionScene, PlaceCardView, LatarArt, MiniMap, JournalModal
    ui/minigames/                # DialogueChoiceModal, SwitchboardModal, TypingSpamModal
```

### Menambah cutscene di babak baru

Isi field berikut pada `RoomDef` (semuanya opsional):

```ts
{
  babak: 'Babak 10',
  place: { name, address, time, now, pin: MAP_POINTS.xxx },
  transitionIn: { kind: 'sunset', caption: '…', stamp: '18 Agustus 1945' },
  intro: [
    { kind: 'latar', art: 'village', text: '…' },          // cutscene latar
    { kind: 'line', speaker: 'Soekarno', npcId: 'soekarno', text: '…', recorded: true }, // dialog
    { kind: 'monolog', text: '…' },                         // suara hati pemain
    { kind: 'journal', character: 'Hatta', text: '…' },     // pindah ke tokoh asli
  ],
  mission: 'Kalimat pembuka misi',
  outro: [ … ],
  quiz: { question, options, answer, explain },          // answer -1 = renungan
  playerIsRaka: true,                                    // atau playerName + playerLook tokoh
}
```

## Yang masih perlu dikerjakan

- Model 3D **Raka** dan **Sayuti Melik** (sementara memakai karakter balok).
- Model figuran: Darwis, Sudiro, Suhud, Wilopo, B.M. Diah, pemandu museum.
- Cek ulang kondisi gedung Lembaga Bakteriologi sekarang untuk kartu tempat.
- Musik latar dan suara narator.

Saat pengembangan (`npm run dev`), store bisa diakses dari konsol peramban lewat `window.__game.getState()` untuk melompat babak, misalnya `window.__game.getState().enterRoom(5)`.

## Pembaruan v2.1 (Desember 2026)

| Perbaikan | Keterangan |
| --- | --- |
| Kartu tempat | Tidak maju sendiri lagi. Tekan tombol apa saja atau ketuk layar untuk lanjut. |
| Potret di dialog | Potret tokoh tampil di samping kotak dialog (kiri untuk tokoh lain, kanan untuk pemain). Potret ada di `public/portraits/`. |
| Model placeholder | Tokoh tanpa model asli (Raka, Sayuti Melik, Darwis, Sudiro, Suhud, Wilopo, B.M. Diah, pemandu, Subeno, Trimurti, pemuda umum) memakai model sementara. |
| Benda lihat | Benda bertanda 🔍 bisa didekati dan dilihat: tampilan dekat (dokumen bertulisan, foto, atau benda) dan dialog. Benda tetap di peta dan tidak masuk tas. |
| Tas (hotbar) | Kotak di bawah layar seperti Minecraft. Barang yang dipakai di babak berikutnya masuk tas (`grants`) dan hilang saat dipakai (`consumes`). |
| Dialog saat ambil barang | Barang bisa punya `dialog` dan `closeup`. Contoh: pendapat Wikana, Darwis, dan Sukarni di Babak 2. |
| Arsip = layar loading | Di akhir babak, bacaan arsip tampil penuh layar sambil memuat babak berikutnya. Tombol lanjut muncul setelah ±4,5 detik, jadi pemain bisa membaca dulu. |
| Babak 1 dipecah dua | 1/2: cutscene kamera 3D Sukarni membangunkan Raka, lalu mengendap ke pintu asrama mengikuti panah kuning. 2/2: nyalakan radio, lalu minigame putar kenop frekuensi (3 stasiun, seperti brankas). |
| Kamera sinematik | Langkah cutscene `shot` menggerakkan kamera dari samping/rendah dan menggerakkan tokoh (`actions`: jalan, berbaring, berdiri). Babak lain otomatis diberi shot pembuka. |
| Ilustrasi latar | Ilustrasi siluet dramatis dengan cahaya, kabut, butiran film, dan gerak kamera pelan. |
| Audio | Musik latar pelan per suasana, suara malam/siang/museum, langkah kaki, desis radio yang makin jelas, dan suara tokoh (Web Speech API, bahasa Indonesia). Tokoh dengan `barks` menyapa saat didekati. |

### Model placeholder

```bash
node scripts/buat-model-placeholder.mjs
```

Daftar tokoh dan warnanya ada di `scripts/placeholder-tokoh.json`. Saat model asli sudah jadi, timpa saja `public/models/karakter/<id>.glb` (nama bagian tubuhnya harus sama: `Kepala`, `Lengan_Kiri`, `Lengan_Kanan`, `Kaki_Kiri`, `Kaki_Kanan`, `Mulut`, `Kelopak_Mata`), lalu hapus baris `placeholder: true` di `src/data/characterModels.ts` dan hapus tokoh itu dari `placeholder-tokoh.json`.

### Suara tokoh

Suara memakai suara bawaan peramban. Di Windows, suara bahasa Indonesia biasanya tersedia di Edge ("Microsoft Ardi/Gadis Online") atau Chrome ("Google Bahasa Indonesia"). Kalau tidak ada, peramban memakai suara bawaan lain. Tombol suara di HUD mematikan semua audio, termasuk suara tokoh.

### Contoh data baru

```ts
// Benda lihat
inspectables: [{ id: 'koran', label: 'Koran Asia Raya', position: [5, 0.6],
  closeup: { kind: 'document', title: 'Asia Raya', style: 'print', text: '…' },
  dialog: [{ kind: 'monolog', text: '…' }] }],

// Cutscene kamera 3D
{ kind: 'shot', speaker: 'Sukarni', npcId: 'sukarni', text: 'Hei, Dik! Bangun!',
  camera: { from: [-3.4, 2.6, 6.2], look: [-6.2, 0.3, 4.0], duration: 3 },
  actions: [{ actor: 'player', pose: 'stand' }, { actor: 'sukarni', moveTo: [1.4, -4.7] }] },

// Sapaan saat didekati
{ id: 'sjahrir', name: 'Sutan Sjahrir', barks: ['Hati-hati, Kempeitai bisa lewat kapan saja.'], … }
```

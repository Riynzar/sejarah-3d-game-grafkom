# Arsip Sejarah 3D — Dokumentasi Versi 1

> Webgame 3D edukasi sejarah Indonesia bergaya "arsip museum". Cerita pertama: **Peristiwa Rengasdengklok 1945**, dimainkan dalam 6 stage dari kabar kekalahan Jepang sampai pembacaan Proklamasi.

| | |
|---|---|
| **Mata kuliah** | Grafika Komputer, semester 5 |
| **Versi** | 1 (versi pertama yang di-deploy) |
| **Live** | https://sejarahindogame.vercel.app |
| **Repo** | https://github.com/Riynzar/sejarah-3d-game-grafkom |
| **Platform** | Browser desktop (keyboard) dan HP (layar sentuh) |

![Lobby](screenshots/01-lobby.jpg)

---

## Daftar isi

1. [Gambaran umum](#1-gambaran-umum)
2. [Alur permainan](#2-alur-permainan)
3. [Enam stage Peristiwa Rengasdengklok](#3-enam-stage-peristiwa-rengasdengklok)
4. [Kontrol](#4-kontrol)
5. [Screenshot](#5-screenshot)
6. [Teknologi](#6-teknologi)
7. [Menjalankan di komputer sendiri](#7-menjalankan-di-komputer-sendiri)
8. [Struktur repo](#8-struktur-repo)
9. [Cara kerja kode](#9-cara-kerja-kode)
10. [Menambah peristiwa baru](#10-menambah-peristiwa-baru)
11. [Catatan perbaikan](#11-catatan-perbaikan)

---

## 1. Gambaran umum

Pemain berperan sebagai pemuda, anggota PETA, atau tokoh pendamping yang ikut mengalami rangkaian peristiwa menuju Proklamasi Kemerdekaan. Setiap stage adalah satu ruangan 3D berbentuk diorama mainan, dengan satu mekanik permainan yang berbeda (mengendap, mengumpulkan, mengawal, menyusun, ritme).

Setelah tujuan stage tercapai, muncul **Arsip**: kartu bacaan singkat berisi kejadian sejarah di stage itu, tanggalnya, dan sumber pustakanya. Di akhir peristiwa, pemain melihat **Rekam Kronologi & Rujukan Pustaka** berisi keenam arsip secara berurutan.

Gaya visual: low-poly "toy diorama" (terinspirasi Archero dan Crossy Road), karakter chibi berbentuk balok, warna sepia dan merah marun seperti arsip museum.

## 2. Alur permainan

```
Lobby (pilih peristiwa) ──► Stage 1 ──► Arsip 1 ──► Stage 2 ──► ... ──► Stage 6 ──► Arsip 6 ──► Peristiwa Selesai
                                │                                                             (kronologi + pustaka)
                                └─ Kontrol Game & petunjuk mekanik muncul di awal stage
```

- **Lobby**: diorama 3D dengan karakter, radio, dan tiang bendera. Tombol panah untuk memilih peristiwa (saat ini baru satu), lalu **MULAI MAIN**.
- **Di dalam stage**: panel kiri atas menunjukkan nomor room, nama tempat, dan progres tujuan. Tombol kanan atas: **Arsip**, **Bantuan**, **Ulangi stage**, dan **Suara**.
- **Tertangkap penjaga**: stage diulang dari awal, dengan jeda aman singkat.
- **Selesai**: tombol **Kembali ke Lobby** atau **Main Ulang**.

## 3. Enam stage Peristiwa Rengasdengklok

| # | Tempat | Waktu | Mekanik | Tujuan | Arsip yang dibuka |
|---|---|---|---|---|---|
| 1 | Kantor Domei | Malam | **Sadap Radio** (`stealth_tune`) | Mengendap menghindari patroli, tahan tombol aksi di dekat radio tabung untuk menangkap siaran BBC | Berita Kekalahan Jepang dari Sekutu (14–15 Agu 1945) |
| 2 | Pegangsaan | Malam | **Kumpul Argumen** (`collect_deliver`) | Ambil 3 argumen (Vacuum of Power, Tanpa PPKI, Proklamasi Segera), hindari bola "Keraguan", serahkan ke Soekarno | Perbedaan Pandangan Golongan Muda dan Golongan Tua (15 Agu 1945) |
| 3 | Jalan Karawang | Subuh | **Kawal Senyap** (`stealth_escort`) | Kawal Soekarno-Hatta ke gerbang aman, lempar batu untuk mengalihkan penjaga | Pengamanan Soekarno-Hatta ke Rengasdengklok |
| 4 | Rumah Djiaw Kie Siong | Senja | **Perundingan** (`collect_deliver`) | Ambil Jaminan PETA dari Chudanco Subeno, sambut A. Soebardjo, satukan kesepakatan | Kesepakatan di Rumah Djiaw Kie Siong |
| 5 | Rumah Maeda | Malam | **Susun Naskah** (`puzzle_assemble`) | Himpun 3 kalimat rumusan, susun di mesin tik bersama Sayuti Melik | Perumusan Teks Proklamasi |
| 6 | Pegangsaan Timur 56 | Siang | **Kibar Merah Putih** (`rhythm_action`) | Dekati tiang bambu, tekan tombol tepat saat penanda di zona hijau | Pembacaan Proklamasi Kemerdekaan Indonesia |

Tokoh yang muncul: Sutan Sjahrir, Soekarno, Moh. Hatta, Darwis, Chaerul Saleh, Sukarni, Chudanco Subeno, A. Soebardjo, Fatmawati, Djiaw Kie Siong, Sayuti Melik, Laks. Maeda, Suhud, para penjaga Jepang, dan hadirin.

## 4. Kontrol

### PC (keyboard)

| Tombol | Fungsi |
|---|---|
| `W` `A` `S` `D` / tombol panah | Bergerak |
| `Spasi` / `E` | Aksi: ambil, serahkan, ketik, ketuk. Ditahan untuk menyetel radio |
| `F` | Lempar batu untuk mengalihkan penjaga (stage 3) |
| `B` | Buka/tutup Arsip |

### HP (layar sentuh)

| Tombol | Fungsi |
|---|---|
| Joystick (kiri bawah) | Bergerak |
| **AKSI** (kanan bawah) | Aksi (tahan untuk menyetel radio) |
| **Batu** | Lempar batu (hanya muncul di stage 3) |
| **Buku/Arsip** | Buka Arsip |

Setiap stage menampilkan **petunjuk mekanik** singkat di awal, misalnya "Tahan SPASI: Setel Radio".

## 5. Screenshot

| | |
|---|---|
| ![Lobby](screenshots/01-lobby.jpg) **Lobby**: pilih peristiwa dan mulai main | ![Kantor Domei](screenshots/02-kantor-domei.jpg) **Stage 1, Kantor Domei**: area merah adalah jarak pandang patroli |
| ![Arsip](screenshots/03-arsip-sejarah.jpg) **Arsip**: bacaan sejarah dan sumber setelah stage selesai | ![Jalan Karawang](screenshots/04-jalan-karawang.jpg) **Stage 3, Jalan Karawang**: kawal Soekarno-Hatta ke gerbang hijau |
| ![Rumah Djiaw Kie Siong](screenshots/05-rumah-djiaw-kie-siong.jpg) **Stage 4, Rumah Djiaw Kie Siong** | ![Jaminan PETA](screenshots/06-rumah-djiaw-jaminan-peta.jpg) **Stage 4**: membawa Jaminan PETA (progres 1/3) |
| ![Susun Naskah](screenshots/07-rumah-maeda-susun-naskah.jpg) **Stage 5, Rumah Maeda**: menyusun naskah Proklamasi | ![Pegangsaan Timur 56](screenshots/08-pegangsaan-timur-56.jpg) **Stage 6, Pegangsaan Timur 56**: pengibaran bendera |
| ![Peristiwa Selesai](screenshots/09-peristiwa-selesai.jpg) **Peristiwa Selesai**: rekam kronologi dan rujukan pustaka | |

## 6. Teknologi

| Bagian | Library |
|---|---|
| UI | React 19, TypeScript, Tailwind CSS 3 |
| 3D | three.js, @react-three/fiber (R3F), @react-three/drei |
| State | zustand (state UI dan progres), objek `runtime` biasa (posisi dan data per frame) |
| Audio | howler (efek suara) |
| Build | Vite, oxlint |
| Deploy | Vercel |

Semua objek 3D di versi 1 dibuat dari primitif kode (kotak membulat, silinder, bola), tanpa file model dari luar. Animasi karakter juga prosedural: lengan dan kaki diayun dengan fungsi `sin`.

## 7. Menjalankan di komputer sendiri

Butuh Node.js 20 atau lebih baru.

```bash
npm install       # sekali saja
npm run dev       # buka http://localhost:5173
npm run build     # build produksi ke folder dist/
npm run lint      # cek kode dengan oxlint
```

## 8. Struktur repo

Struktur setelah dirapikan (Desember 2026):

```
sejarah-3d-game-grafkom/
├── docs/                       Dokumentasi
│   ├── README.md               Indeks dokumentasi
│   └── v1/                     Dokumentasi versi 1 (file ini + screenshot)
├── public/
│   ├── favicon.svg
│   └── models/karakter/        Model 3D tokoh (.glb), untuk versi berikutnya
├── src/
│   ├── main.tsx                Titik masuk React
│   ├── App.tsx                 Memilih layar: lobby, room, atau selesai
│   ├── index.css               Tailwind dan gaya global
│   ├── audio/sfx.ts            Efek suara
│   ├── data/
│   │   ├── types.ts            Tipe data: peristiwa, room, NPC, mekanik
│   │   ├── eventsRegistry.ts   Daftar semua peristiwa
│   │   ├── characterModels.ts  Pemetaan ID tokoh → file model 3D
│   │   └── events/
│   │       └── rengasdengklok.ts   Isi 6 stage: tata letak, tokoh, mekanik, arsip
│   ├── store/
│   │   ├── useGameStore.ts     State game (zustand): layar, room, progres, modal
│   │   ├── runtime.ts          Data per frame: posisi pemain/NPC, tabrakan, waktu
│   │   └── inputState.ts       Keyboard dan joystick
│   └── components/
│       ├── 3d/
│       │   ├── characters/     Karakter: ChibiCharacter, ModelChibi, HistoricalNPC,
│       │   │                   PatrolGuard, PlayerController
│       │   ├── world/          Ruangan dan lobby: RoomArena, LobbyDiorama, WorldLabels
│       │   ├── mechanics/      Logika 5 mekanik + MechanicRouter
│       │   └── props/          Perabot dan objek luar ruang (low-poly)
│       └── ui/                 HUD, modal, popup arsip, kontrol HP
├── index.html
├── package.json
└── vite.config.ts, tsconfig*.json, tailwind.config.js, ...
```

> Di versi 1 yang di-deploy, semua komponen 3D masih berada langsung di `src/components/3d/`. Pemindahan ke `characters/` dan `world/` hanya mengubah lokasi file, tanpa mengubah perilaku game.

## 9. Cara kerja kode

- **Data-driven.** Isi cerita ditulis sebagai data di `src/data/events/rengasdengklok.ts`. Setiap room berisi: tema dan waktu, posisi awal pemain, perabot, NPC, penjaga patroli, konfigurasi mekanik, petunjuk kontrol, dan arsip sejarah.
- **`RoomArena`** membaca data room lalu menyusun dunia 3D: lantai, dinding, props, NPC, penjaga, dan pemain. Setelah itu `MechanicRouter` memilih komponen mekanik sesuai `mechanic.type`.
- **Dua jenis state:**
  - `useGameStore` (zustand) untuk hal yang memicu render ulang UI: layar aktif, room, progres, modal.
  - `runtime` (objek biasa) untuk data yang berubah tiap frame: posisi, kecepatan, tabrakan, noise. Data ini sengaja tidak memicu render ulang supaya game tetap lancar.
- **Penjaga patroli** berjalan mengikuti titik rute, punya kerucut pandang (jarak dan sudut), dan memeriksa garis pandang. Kalau pemain atau rombongan terlihat, stage diulang.
- **Karakter** (`ChibiCharacter`) dibuat dari primitif. Animasi jalan, goyang, dan kedip dihitung dengan `sin` di `useFrame`.

## 10. Menambah peristiwa baru

1. Buat file `src/data/events/<slug>.ts` yang mengekspor objek `HistoricalEvent`. Contohnya lihat `rengasdengklok.ts`.
2. Import file itu di `src/data/eventsRegistry.ts`, lalu tambahkan ke array `EVENTS_REGISTRY`.
3. Peristiwa baru otomatis muncul di lobby dan bisa dipilih dengan tombol panah.

Mekanik yang sudah tersedia: `stealth_tune`, `collect_deliver`, `stealth_escort`, `puzzle_assemble`, `rhythm_action`.

---

## 11. Catatan perbaikan

Hasil evaluasi tim terhadap versi 1, untuk dikerjakan di versi berikutnya.

### Masalah di versi 1

- **Tampilan masih terasa "AI slop"**: karakter balok terlihat seragam, dan wajah tokoh sulit dibedakan satu sama lain (lihat stage 4 dan 6).
- **Cerita terlalu singkat dan terlalu cepat** untuk anak kelas 5 SD yang belum tahu ceritanya. Tidak ada adegan atau dialog yang menjelaskan *kenapa* sesuatu terjadi. Arsip baru muncul setelah stage selesai.
- **Tidak ada cutscene dan dialog.** Tokoh hanya berdiri, dan konteks cerita hanya tersampaikan lewat teks arsip.
- **Tutorial kurang mulus.** Kontrol dijelaskan sekaligus dalam satu modal, belum ada daftar tujuan yang jelas di tiap stage.
- **Progres tidak disimpan.** Menutup browser berarti mengulang dari stage 1, dan belum ada fitur memilih stage.
- **Belum ada penilaian atau hadiah** (bintang, skor, atau kustomisasi).
- **Variasi minigame terbatas** (5 mekanik untuk 6 stage).
- **Sumber sejarah** perlu dicek ulang dan diseragamkan dengan naskah kronologis yang sudah disusun.

### Rencana perbaikan

| # | Rencana | Status (Des 2026) |
|---|---|---|
| 1 | Sumber sejarah terverifikasi, plus halaman sumber di akhir game | Naskah kronologis dan daftar sumber **sudah disusun** (dokumen terpisah). Halaman di game belum |
| 2 | Cerita sekitar 30 menit untuk anak kelas 5 SD, dengan alur latar belakang → masalah → klimaks → resolusi, boleh lebih dari 6 stage, dengan transisi antar stage | Susunan babak dan naskah cutscene **sudah ada**, belum masuk ke game |
| 3 | Cutscene di dalam engine (karakter dan kamera bergerak) plus dialog potret dengan mata berkedip, bibir bergerak, dan suara | Fondasi **siap**: model tokoh punya mulut dan kelopak mata, dan ada `runtime.talking` untuk menggerakkan mulut. Sistem cutscene belum |
| 4 | Identitas visual tiap tokoh | **Sebagian**: 13 model 3D tokoh sudah terpasang (lihat preview di bawah). Masih versi sementara, belum pose A |
| 5 | Minigame baru: labirin dan spam-attack | Belum |
| 6 | Simpan progres dan pilih stage yang sudah terbuka | Belum |
| 7 | Bintang dari waktu dan kuis, lalu poin untuk kustomisasi karakter | Belum |
| 8 | Lingkungan dan UI yang lebih khas (tidak generik) | Belum |
| 9 | Tutorial bertahap dan daftar tujuan di tiap stage | Belum |
| 10 | Uji coba dan feedback pemain (MiroFish) | Belum |
| 11 | Peristiwa sejarah lain setelah Rengasdengklok | Nanti |

### Preview versi berikutnya: model tokoh 3D

Tokoh-tokoh dibuat ulang sebagai model 3D chibi low-poly (dibuat dengan Tencent Hunyuan 3D, lalu diberi engsel untuk animasi). Animasinya tetap prosedural dengan fungsi `sin`, sama seperti versi 1.

![Model tokoh](screenshots/v2-preview-model-tokoh.jpg)

![Model tokoh di dalam game](screenshots/v2-preview-dalam-game.jpg)

Cara kerjanya:
- File model ada di `public/models/karakter/<id>.glb`, dan pemetaan ID tokoh ke file ada di `src/data/characterModels.ts`.
- Semua model memakai nama bagian yang sama: `Kepala`, `Lengan_Kiri`, `Lengan_Kanan`, `Kaki_Kiri`, `Kaki_Kanan`, `Mulut`, `Kelopak_Mata`. Mengganti model cukup dengan menimpa file `.glb`.
- Mulut: `scale.y` bernilai `0.001` saat diam dan `0.35` sampai `1` saat bicara. Aktifkan lewat `runtime.talking.add('<id>')`.
- Kalau file model gagal dimuat, karakter otomatis kembali ke bentuk balok, jadi game tidak error.
- Tokoh tanpa model (pemain, penjaga, Darwis, Subeno, Sayuti Melik, Suhud, hadirin) masih memakai karakter balok.

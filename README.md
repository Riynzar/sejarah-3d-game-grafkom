# Arsip Sejarah 3D — Peristiwa Rengasdengklok

Game edukasi berbasis web untuk proyek akhir mata kuliah Grafika Komputer. Kamu bermain sebagai **Raka**, pelajar rekaan yang terlempar dari Museum Perumusan Naskah Proklamasi ke Agustus 1945. Dalam perjalanan kembali ke masa kini, kamu menyimak siaran radio, mengikuti perundingan, dan membantu menyiapkan pembacaan Proklamasi.

[Main di Vercel](https://sejarahindogame.vercel.app) · [Panduan versi 2](docs/v2/README.md) · [Arsip versi 1](docs/v1/README.md)

| Jelajah museum | Dialog di Asrama Menteng 31 | Mencari frekuensi radio |
| --- | --- | --- |
| ![Raka menjelajahi ruang pamer museum](docs/v2/screenshots/museum.png) | ![Sukarni berbicara dengan Sjahrir dan Chaerul](docs/v2/screenshots/dialog.png) | ![Panel radio dengan kenop untuk menyetel frekuensi](docs/v2/screenshots/radio.png) |

## Menjalankan game di komputer

Siapkan **Node.js 22.12 atau lebih baru**, npm, Git, dan peramban yang mendukung WebGL 2.

```bash
git clone https://github.com/Riynzar/sejarah-3d-game-grafkom.git
cd sejarah-3d-game-grafkom
npm ci
npm run dev
```

Buka alamat yang ditampilkan Vite di terminal, biasanya [http://localhost:5173](http://localhost:5173). Pilih **Mulai bermain** di lobi. Game berjalan di peramban tanpa server aplikasi terpisah.

## Cara bermain

Cerita terdiri dari **14 bagian** yang mencakup prolog, sembilan babak, dan epilog. Babak 1, 8, dan 9 masing-masing terbagi dua. Di beberapa babak, kamu berganti peran menjadi tokoh sejarah seperti Wikana atau Sayuti Melik.

Di museum, dekati benda bertanda kaca pembesar lalu tekan **E** atau **Spasi**. Ikuti petunjuk misi di kiri atas layar. Buka **Jurnal** untuk melihat tujuan dan tempat yang sudah dikunjungi, atau **Arsip** untuk membaca latar sejarah babak tersebut.

| Aksi | Keyboard | Layar sentuh |
| --- | --- | --- |
| Berjalan | WASD atau tombol panah | Joystick virtual |
| Memeriksa benda atau berbicara | E atau Spasi | Aksi |
| Mengalihkan perhatian saat pengawalan | F | Batu |
| Membuka arsip sejarah | B | Arsip |

Progres tersimpan di `localStorage` peramban. Gunakan **Lanjutkan** di lobi untuk meneruskan permainan atau **Daftar babak** untuk memainkan ulang bagian yang sudah selesai. Progres di localhost dan Vercel tersimpan terpisah. Menghapus data situs juga menghapus progresnya.

## Pengembangan

Game menggunakan React dan TypeScript. Three.js bersama React Three Fiber merender diorama dan karakter 3D. Zustand mengelola status permainan, Tailwind CSS mengatur antarmuka, dan Howler serta Web Audio API menangani audio.

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan Vite |
| `npm run lint` | Memeriksa kode dengan Oxlint |
| `npm run build` | Memeriksa tipe TypeScript dan membuat berkas produksi di `dist/` |
| `npm run preview` | Meninjau hasil build secara lokal setelah menjalankan `npm run build` |

### Lokasi kode dan aset

| Lokasi | Isi |
| --- | --- |
| [Data Rengasdengklok](src/data/events/rengasdengklok.ts) | Urutan babak, tata letak ruangan, dialog, misi, dan kuis |
| [Komponen 3D](src/components/3d/) | Kamera, pencahayaan, karakter, properti, dan mekanik permainan |
| [Antarmuka](src/components/ui/) | Lobi, petunjuk misi, jurnal, dan minigame |
| [Status dan kontrol](src/store/) | Progres, skor, inventaris, serta input keyboard dan sentuh |
| [Model karakter](public/models/karakter/) | Berkas GLB yang terdaftar di [characterModels.ts](src/data/characterModels.ts) |
| [Audio](src/audio/) | Musik, efek suara, dan pemetaan [rekaman dialog](public/audio/vo/) |

Lihat [dokumentasi versi 2](docs/v2/README.md) untuk daftar misi per babak, contoh penambahan adegan, dan panduan mengganti model karakter sementara.

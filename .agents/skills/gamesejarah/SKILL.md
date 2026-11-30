---
name: gamesejarah
trigger: "@gamesejarah"
description: Membuat modul level webgame 3D edukasi sejarah bergaya Archero / Crossy Road (room-by-room) 100% client-side dengan Full-Screen 3D Game Lobby, karakter Cute Blocky Chibi (`ChibiCharacter.tsx`), lingkungan Minimalis Toy Diorama, UI super ringkas, layout modal & layar akhir anti-clip dengan footer tombol selalu terlihat, auto-bootstrap group project, riset mekanik real-time anti-repetisi, serta kartu arsip sejarah asli bersumber.
---

# SKILL: @gamesejarah (3D Historical Toy-Diorama Archero Generator — v2)

## Tujuan
Saat pengguna memanggil `@gamesejarah <Nama Peristiwa Sejarah>`, kamu bertugas membangun atau menambahkan satu peristiwa sejarah baru yang dapat dimainkan secara penuh ke dalam proyek webgame 3D **100% client-side (stateless SPA)**—baik di perangkat yang sudah memiliki proyek maupun di perangkat rekan tim yang baru pertama kali membuka repositori.

## Standar Design System (WAJIB DIPATUHI DI SETIAP PERISTIWA)
Seluruh tampilan wajib terasa seperti **game kasual 3D sungguhan (gaya Archero / Crossy Road)** berpalet hangat Classic Historical Archive—**BUKAN** halaman blog/artikel penuh teks:

1. **Full-Screen Game Lobby (`HomeHub.tsx` + `LobbyDiorama.tsx`) — NO SCROLL, MINIM TEKS:**
   - Layout wajib full-viewport (`h-screen w-screen overflow-hidden relative`) dengan **Background 3D Live Diorama** (karakter utama chibi 3D berdiri *idle bobbing* di atas panggung diorama mini bertema peristiwa yang sedang dipilih, kamera *angled* bergerak pelan).
   - **Top Bar Ringkas:** Kiri atas badge judul singkat (`SEJARAH 3D`), kanan atas tombol ikon bulat kecil (`?` Kontrol & Audio).
   - **Event Selector Bawah Tengah:** Pemilih stage panah Kiri `<` / Kanan `>` (atau pill carousel) yang menampilkan **HANYA** Nama Peristiwa, Badge Tahun, dan jumlah Stage (`6 Stage`). **DILARANG** menaruh paragraf deskripsi di lobby.
   - **Tombol Utama:** Chunky tactile button (`MULAI MAIN`, `rounded-2xl`, `border-b-4` / `border-b-[5px]`).

2. **Palet Warna & Tipografi (Warm Toy-Archive):**
   - Perkamen Hangat: `#F4EFE6` | Kartu/Panel HUD: `#FAF6EE` / `#EBE3D5` dengan border sepia `#C8B8A2`.
   - Teks Utama: `#2B211A` | Teks Sekunder: `#5C4B3E`.
   - Aksen Utama: Merah marun sejarah (`#8B2626`) dan emas tua/kuningan (`#B88A44`).
   - Aksen Semantik: Merah bata matte `#A82424` (bahaya/stealth), Hijau daun tua matte `#2E6F40` (sukses/ritme).
   - Tipografi: Judul & Badge (`Playfair Display`), Isi Bacaan `HistoricalPopup.tsx` (`Lora` / `Merriweather`), HUD & Kontrol (`Plus Jakarta Sans` / `Inter`).

3. **Karakter 3D — Cute Blocky Chibi (`ChibiCharacter.tsx`):**
   - Semua karakter (Player, NPC Tokoh Sejarah, dan Penjaga) wajib menggunakan komponen `ChibiCharacter.tsx`.
   - **Proporsi:** Kepala kubus membulat besar (`RoundedBox` dari `@react-three/drei`) berukuran ~45% dari total tinggi karakter; badan, tangan, dan kaki pendek membulat dengan animasi jalan *waddle + bounce* lucu serta *idle bobbing*.
   - **Wajah Simpel:** Dua mata oval hitam sederhana (sedikit mengilap) + alis kotak ekspresif; tanpa hidung/mulut rumit.
   - **Aksesoris Ikonik Sederhana:** Bedakan tokoh lewat aksesoris simpel di `CharacterLook` (peci kotak, kacamata bulat tipis, ikat kepala merah-putih / blangkon, kerudung, topi lapangan kotak + warna seragam kusam).

4. **Lingkungan 3D — Minimalis Toy Diorama (`RoomArena.tsx` & `props/`):**
   - Gunakan bentuk geometris bersih & membulat (`RoundedBox`), *color blocking* lembut dan hangat (*matte* alami `roughness: 0.75–0.9`, `metalness: 0.05–0.15`), lantai polos berpola kotak-kotak halus, dan properti ikonik seperlunya agar map bersih dan tidak ramai.
   - Pencahayaan hangat (*warm directional/point light* + *soft shadows*). **DILARANG** menggunakan efek *glossy* berlebihan (selain kilau ringan mata chibi), *neon*, atau *bloom*.

5. **Aturan Teks UI Super Ringkas vs Kartu Bacaan Sejarah:**
   - **Lobby, HUD (`GameHUD.tsx`), & Modal Kontrol (`GlobalControlsModal.tsx`, `MechanicControlHint.tsx`):** Wajib super ringkas—gunakan format **ikon/tombol + 2–5 kata** (misal: `[WASD] Gerak`, `[SPASI] Aksi`, badge `Room 1/6` + progress bar kecil berikon). **DILARANG** menaruh paragraf instruksi panjang di HUD/Lobby/Modal Kontrol.
   - **Kartu Arsip Sejarah (`HistoricalPopup.tsx`):** Merupakan **satu-satunya tempat** yang boleh berisi paragraf bacaan sejarah asli objektif beserta kotak sumber pustaka (`#EBE3D5`), tampil rapi seperti kartu koleksi arsip dengan satu tombol `Lanjut`.

6. **Aturan Layout Scroll & Anti-Clip untuk Layar Akhir & Semua Modal (WAJIB):**
   - **DILARANG** memakai `min-h-full` dengan `overflow-y-auto` di dalam container induk `h-full overflow-hidden` (seperti wrapper `App.tsx`) karena membuat tinggi konten meluber keluar viewport tanpa scrollbar dan memotong tombol aksi di bagian bawah.
   - Layar penutup peristiwa (`EventCompleteModal.tsx`) dan seluruh modal berkonten panjang (`HistoricalPopup.tsx`, `DraftingPuzzleModal.tsx`, maupun modal mekanik baru) **WAJIB** menggunakan pola **Fixed Viewport Flex Card**:
     - Wrapper: `flex h-full w-full items-center justify-center overflow-hidden p-4` (atau `fixed inset-0`).
     - Kartu utama: `flex max-h-[90vh] flex-col overflow-hidden` (atau `max-h-[92vh]`).
     - Header kartu: `shrink-0`.
     - Area isi/daftar panjang: `min-h-0 flex-1 overflow-y-auto` agar daftar kronologi/bacaan selalu dapat di-scroll mulus di desktop maupun mobile.
     - Footer tombol aksi (`Kembali ke Lobby`, `Main Ulang`, `Lanjut`): `shrink-0` menempel tetap di bawah kartu sehingga **selalu terlihat dan dapat diklik tanpa perlu mencari-cari atau terpotong layar**.

## Langkah 0: Auto-Bootstrap Environment & Supporting Skills (Wajib untuk Group Project)
Sebelum membuat peristiwa sejarah, **periksa kondisi direktori kerja saat ini** agar skill tetap berjalan mulus di perangkat rekan tim mana pun:

1. **Cek Struktur Proyek & Dependensi:**
   - Jika `package.json` belum ada: inisialisasi proyek Vite React TypeScript (`npm create vite@latest . -- --template react-ts`).
   - Jika `node_modules` belum ada atau dependensi inti belum terpasang, jalankan:
     ```bash
     npm install
     npm install three @types/three @react-three/fiber @react-three/drei zustand lucide-react howler @types/howler
     npm install -D tailwindcss@3 postcss autoprefixer
     ```

2. **Pasang Supporting Skills (Aman & Gratis):**
   - Periksa apakah CLI mendukung instalasi *agent skills* tambahan dari repositori resmi/terverifikasi. Jika belum terpasang di perangkat ini, jalankan:
     ```bash
     npx skills add vercel-labs/agent-skills --skill vercel-react-best-practices -y || echo "Lanjut menggunakan standar React TS bawaan"
     ```
   - *Aturan Keamanan:* Hanya gunakan paket dari registry NPM resmi dan repositori GitHub terverifikasi.

3. **Cek Core Engine 3D & UI Wajib:**
   - Pastikan file inti berikut sudah ada dengan standar desain terbaru. Jika belum ada (proyek baru), **buatkan terlebih dahulu** sebelum menambah peristiwa:
     - `src/store/useGameStore.ts` (Zustand murni in-memory, tanpa backend/database).
     - `src/data/types.ts` & `src/data/eventsRegistry.ts`.
     - `src/components/3d/` (`ChibiCharacter.tsx`, `PlayerController.tsx`, `RoomArena.tsx`, `HistoricalNPC.tsx`, `LobbyDiorama.tsx`, `WorldLabels.tsx`).
     - `src/components/ui/` (`HomeHub.tsx`, `GlobalControlsModal.tsx`, `MechanicControlHint.tsx`, `HistoricalPopup.tsx`, `EventCompleteModal.tsx`, `MobileControls.tsx`, `GameHUD.tsx`).

## Langkah 1: Audit Mekanik Lama & Riset Inspirasi Real-Time (Anti-Repetisi)
Agar game tidak membosankan dan tidak terus-menerus memakai pola mekanik yang sama:

1. **Audit Peristiwa yang Sudah Ada:**
   - Baca seluruh file di `src/data/events/` (jika sudah ada). Catat mekanik apa saja yang paling sering dipakai sebelumnya.
   - **Aturan Anti-Repetisi:** Maksimal hanya boleh memakai ulang **1–2 mekanik lama** dalam satu peristiwa baru. Sisanya wajib menggunakan variasi baru atau mekanik yang segar.
2. **Eksplorasi Webgame Online Secara Real-Time:**
   - Lakukan pencarian/eksplorasi *real-time* ke referensi situs game web/indie populer (seperti **itch.io**, **Poki**, **CrazyGames**, **Neal.fun**, atau **Coolmath Games**) untuk mencari inspirasi *micro-mechanics* yang seru, cepat dipahami, dan cocok diadaptasi ke kamera *top-down 3D* gaya Archero / Crossy Road.
   - Pastikan setiap mekanik baru tetap **ringan (client-side)**, sesuai gaya visual *toy diorama matte*, dan bisa dikontrol mulus di **PC (Keyboard)** maupun **Mobile (Virtual Joystick + Tombol Aksi)**.

## Langkah 2: Riset & Strukturisasi Kronologi Sejarah
Pecah peristiwa sejarah yang diminta pengguna menjadi **4 hingga 6 Stage (Room)** yang kronologis (dari pemicu awal hingga klimaks/akhir peristiwa). Untuk setiap Room, tentukan:
1. **Nama Singkat & Tanggal** (akurat & muat di badge HUD).
2. **Setting Toy Diorama 3D** (palet warna ruangan hangat, pencahayaan lembut, dan sedikit properti ikonik membulat agar tidak ramai).
3. **Mekanik Interaktif Unik** (hasil dari Langkah 1, bukan sekadar kuis pilihan ganda).
4. **Pemeran Chibi:** 1 *Playable Character* + *Key NPCs* relevan dengan `CharacterLook` beraksesoris ikonik simpel, serta rintangan/patroli jika sesuai konteks.

## Langkah 3: Panduan Kontrol Ringkas per Mekanik (PC & Mobile)
Untuk setiap Room, wajib sertakan properti `controlHint` dengan teks **super ringkas** (ikon/tombol + 2–5 kata, **bukan paragraf**) agar `MechanicControlHint.tsx` otomatis menampilkannya saat mekanik baru ditemui:
- `mechanicId`: ID unik mekanik (untuk mendeteksi apakah sudah tampil di sesi ini).
- `mechanicName`: Nama mekanik singkat (2–3 kata).
- `summary`: Ringkasan 3–5 kata saja.
- `pcInstruction`: Daftar pasangan `[tombol, aksi 2–3 kata]`, misal `[['WASD', 'Gerak'], ['SPASI', 'Aksi']]`.
- `mobileInstruction`: Daftar pasangan `[kontrol, aksi 2–3 kata]`, misal `[['Joystick', 'Gerak'], ['AKSI', 'Interaksi']]`.
*(Pastikan `GlobalControlsModal.tsx` tetap aktif muncul setiap kali webgame pertama kali dibuka).*

## Langkah 4: Penulisan Kartu Bacaan Sejarah Asli (Wajib per Scene)
Untuk **setiap Room**, tulis objek `historicalReading` (satu-satunya tempat narasi panjang) dengan aturan ketat:
- `title`: Judul fase peristiwa yang jelas.
- `body`: Ringkasan fakta sejarah asli (2–4 kalimat padat). **DILARANG** menggunakan bahasa game (seperti "kamu berhasil", "poin", "level") di dalam teks ini. Tulis seperti kutipan buku sejarah atau ensiklopedia yang objektif.
- `source`: Minimal 1 referensi sejarah yang kredibel (buku sejarawan, arsip nasional, atau jurnal sejarah yang nyata).

## Langkah 5: Implementasi Data & Komponen 3D (100% Client-Side)
1. Buat file data baru di `src/data/events/<slug-peristiwa>.ts`.
2. Pastikan struktur objek mematuhi *interface* `HistoricalEvent` di `src/data/types.ts`.
3. Jika ada mekanik interaktif baru dari hasil riset Langkah 1, implementasikan logikanya secara modular di `src/components/3d/mechanics/` dan hubungkan ke `MechanicRouter.tsx` tanpa merusak mekanik yang sudah ada.
4. Jika butuh modal baru untuk mekanik interaktif, wajib patuhi **Aturan Layout Scroll & Anti-Clip** (`flex max-h-[90vh] flex-col overflow-hidden` + body `min-h-0 flex-1 overflow-y-auto` + footer `shrink-0`).
5. Jika butuh properti 3D baru, buat komponen *toy diorama matte* yang bersih dan membulat di `src/components/3d/props/`.
6. **Zero-Backend:** Dilarang menambahkan API call, database, atau penyimpanan progress di server.

## Langkah 6: Auto-Update Home Hub (`eventsRegistry.ts`)
1. Buka `src/data/eventsRegistry.ts`.
2. Import peristiwa baru yang baru saja dibuat dan tambahkan ke array `EVENTS_REGISTRY` (**jangan menghapus atau menimpa peristiwa yang sudah ada**).
3. Pastikan peristiwa otomatis dapat dipilih di **Full-Screen Game Lobby** (`HomeHub.tsx`) lewat stage selector `<` `>` (Nama Peristiwa, Badge Tahun, Jumlah Stage, tombol `MULAI MAIN`, dan preview karakter chibi pada `LobbyDiorama.tsx`).

## Langkah 7: Verifikasi & Laporan
1. Jalankan `npx tsc --noEmit`, `npm run lint`, dan `npm run build` untuk memastikan tidak ada *broken import*, error TypeScript, atau masalah *static build*.
2. Pastikan seluruh layar akhir (`EventCompleteModal.tsx`) dan modal bacaan/mekanik dapat di-scroll dengan lancar serta tombol `Kembali ke Lobby`, `Main Ulang`, dan `Lanjut` selalu terlihat tanpa terpotong di layar desktop maupun mobile.
3. Laporkan secara ringkas:
   - Daftar Stage/Room yang dibuat.
   - Mekanik interaktif baru yang diadaptasi (beserta sumber inspirasinya).
   - Konfirmasi bahwa peristiwa sudah mengikuti standar **Full-Screen Game Lobby + Cute Blocky Chibi 3D + Minimalis Toy Diorama + Anti-Clip Scroll**, terdaftar di `eventsRegistry.ts`, dan siap di-deploy sebagai static SPA.

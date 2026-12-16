---
name: episode-sejarah-3d
description: Buat episode (peristiwa sejarah) baru untuk game Arsip Sejarah 3D (repo sejarah-3d-game-grafkom) dengan gaya yang sama seperti Rengasdengklok, dari sumber/cerita yang diberikan, dengan minigame dan peta yang berbeda dari episode yang sudah ada.
---

# Episode baru Arsip Sejarah 3D

Pakai skill ini saat pengguna ingin menambah peristiwa sejarah baru ke game **Arsip Sejarah 3D** (React 19 + R3F + zustand, repo `sejarah-3d-game-grafkom`). Masukan pengguna: nama peristiwa dan/atau sumber/cerita (teks, tautan, PDF). Hasil: satu file episode baru yang bisa dimainkan, minigame baru, peta baru, dan dokumentasi.

Episode acuan gaya: `src/data/events/rengasdengklok.ts`. Baca file itu dan `docs/v2/README.md` dulu sebelum menulis apa pun.

## 0. Siapkan dan pahami repo

1. Pastikan berada di branch kerja tim (mis. `versi_naura`) dan `git pull` dulu. Jangan menimpa perubahan teman; kalau ada bentrok, gabungkan.
2. Baca: `src/data/types.ts` (RoomDef, MechanicConfig, CutsceneStep, PlaceCard, TransitionDef, QuizDef), `src/data/eventsRegistry.ts`, `src/data/characterModels.ts`, `src/data/avatar.ts`, `src/components/3d/mechanics/MechanicRouter.tsx`.
3. **Buat daftar yang sudah terpakai** (jangan diandalkan dari ingatan, baca kodenya):
   - Tipe minigame: semua `type: '...'` di union `MechanicConfig` di `types.ts`.
     Saat skill ini ditulis: `stealth_tune` (+ putar frekuensi radio), `reach_point`, `explore`, `collect_deliver`, `stealth_escort`, `puzzle_assemble`, `rhythm_action`, `dialogue_choice`, `switchboard`, `typing_spam`, `drive`, `cutscene_only`.
   - Peta: untuk tiap `RoomDef` di semua episode, catat jenis tempat, `theme` (outdoor, timeOfDay, floorStyle, wallStyle) dan prop utama.

## 1. Riset & naskah

1. Kumpulkan kronologi dari sumber pengguna; lengkapi dengan sumber tepercaya (buku sejarah nasional, situs pemerintah/museum, jurnal). Catat perbedaan antar-sumber.
2. Tulis kronologi (tanggal, jam, tempat, tokoh, kejadian, sumber). Tandai mana fakta dan mana dramatisasi.
3. Target pemain: siswa SD kelas 5. Bahasa sederhana, tidak ada kekerasan grafis, istilah sensitif dijelaskan sekali oleh narator saja.
4. Kalimat tokoh asli yang tercatat di sumber diberi `recorded: true` (tanda ★). Jangan mengarang kutipan lalu menandainya ★.

## 2. Struktur episode (sama seperti Rengasdengklok)

- **Prolog di masa kini** (`era: 'now'`): Raka/pemain mengunjungi museum atau situs bersejarah yang terkait peristiwa itu, lalu benda bersejarah memicu perjalanan waktu (`transitionIn: { kind: 'timewarp_back' }` di babak 1).
- **6–10 babak** mengikuti kronologi. Babak boleh dipecah `Babak N · 1/2`, `· 2/2` bila ada dua minigame.
- **Epilog di masa kini** (`timewarp_forward`, `mechanic: { type: 'cutscene_only' }`, kuis renungan `answer: -1`).
- **Tokoh yang dimainkan berselang-seling:** sekitar separuh babak Raka (`playerIsRaka: true`), sisanya tokoh asli lewat langkah `journal` ("Kini kau Wikana", dengan kalimat pembuka yang berbeda-beda, jangan selalu "Ayo bantu…").
- Setiap babak memakai urutan: `transitionIn` → `place` (kartu tempat dengan baris **Sekarang:**) → `intro` (cutscene latar + dialog) → `mission` (kalimat pembuka yang bervariasi) → minigame → `outro` → `quiz` → arsip (`historicalReading` + `source`).
- **Transisi menyambung:** benda/suara dari babak sebelumnya membuka babak berikutnya (jenis di `TransitionKind`). Variasikan, jangan pakai jenis yang sama berturut-turut.
- Tas: barang yang dipakai di babak berikutnya memakai `grants` / `consumes`. Benda yang hanya dilihat memakai `inspectables` (dengan `closeup` dokumen/foto/benda + dialog).
- Tokoh di sekitar pemain diberi `barks` (sapaan saat didekati).

## 3. Minigame BARU (wajib)

- Setiap episode baru harus punya **minimal 3 jenis minigame yang belum pernah ada** (bandingkan dengan daftar di langkah 0), dan **tidak lebih dari 3 babak** yang memakai ulang jenis lama.
- Minigame harus masuk akal untuk kejadiannya (contoh ide: menyusun barisan kapal, membaca sandi semafor/morse, mengatur logistik dapur umum, memetakan rute gerilya, mencocokkan dokumen perundingan, menyamarkan diri di pasar, menimbang/menjatah beras, menambal perahu, memotret tanpa ketahuan).
- Cara menambah:
  1. Tambahkan `interface XxxConfig { type: 'xxx'; … progressLabel: string }` di `types.ts` dan masukkan ke union `MechanicConfig`.
  2. Buat komponennya: mekanik 3D di `src/components/3d/mechanics/` (pakai `mechanicRunning()`, `consumeAction()`, `useGameStore.getState().setProgress/clearRoom/addMistake/caught`), atau minigame layar di `src/components/ui/minigames/` yang dibuka lewat `ModalTriggerMechanic` + `openPuzzle()` / `solvePuzzle()`.
  3. Daftarkan di `MechanicRouter.tsx` (dan modal di `App.tsx` bila ada).
  4. Isi `controlHint` (PC & mobile) untuk tiap babak.
  5. Kesalahan pemain dihitung dengan `addMistake()` supaya bintang (★) adil.

## 4. Peta BARU (wajib)

- Setiap babak punya peta sendiri yang sesuai latar ceritanya. **Jangan menyalin tata letak ruangan episode lain.** Bedakan minimal pada dua hal: jenis tempat, `floorStyle`/`wallStyle`, waktu (`timeOfDay`), `partitions` (sekat & pintu), dan susunan prop.
- Gunakan prop yang ada di `PropType` (Furniture.tsx, Furniture2.tsx, Outdoor.tsx). Bila latar butuh benda baru (kapal, dermaga, gerbong, meriam tua, warung), buat komponen prop baru beserta `footprints.ts`-nya, dengan gaya low-poly hangat yang sama (`RBox`, `Cyl`, `Matte`, `PALETTE`).
- Ukuran ruangan 12–18 × 9–12. Cek jalur bisa dilalui: tidak ada tokoh/benda di atas jalur panah, jarak antar-tokoh ≥ 0.8.

## 5. Tokoh

- Tokoh yang sudah punya model `.glb` ada di `CHARACTER_MODELS`. Tokoh baru tanpa model otomatis memakai model figuran umum (`pemuda_umum`, atau `ibu_b` bila `look.hat` = `'kerudung'`) sampai modelnya dibuat di Hunyuan dan di-rig. Figuran boleh memakai model tokoh lain lewat field `model`.
- Setiap tokoh yang berbicara di cutscene sebaiknya hadir sebagai NPC di ruangan itu (supaya kamera bisa menyorotnya). Pembicara di luar ruangan diberi potret lewat `EXTRA_LOOKS` + `EXTRA_SPEAKERS` di `characterModels.ts`.
- Tambahkan biografi tokoh ke `src/data/figures.ts`.

## 6. Cutscene & kamera

- Dialog biasa: `{ kind: 'line', speaker, npcId, text, mood? }`. Kamera dialog ditata otomatis (framing.ts): pembicara & lawan bicara saling menghadap, kamera setinggi mata di samping bahu. **Jangan menulis koordinat kamera untuk dialog biasa.**
- Pakai `kind: 'shot'` hanya untuk adegan khusus (pemandangan pembuka, tokoh berjalan, berbaring/bangun, membuka pintu). Kamera manual tetap dirapikan otomatis, tapi pilih posisi di depan tokoh, ketinggian 0.6–3.5, jangan di belakang kepala atau di dalam benda.
- Cutscene latar (`kind: 'latar'`) memakai ilustrasi `LatarArt`. Bila butuh pemandangan baru, tambahkan ilustrasi siluet di `LatarArt.tsx` dengan gaya yang sama (siluet, cahaya hangat, kabut).

## 7. Daftarkan & dokumentasikan

1. Buat `src/data/events/<slug>.ts` yang mengekspor `HistoricalEvent`, lalu tambahkan ke `EVENTS_REGISTRY` (jangan menghapus episode lain).
2. Tambahkan posisi peta mini baru di `src/data/mapPoints.ts` bila perlu.
3. Tulis `docs/<slug>/README.md`: ringkasan, tabel babak (tempat, tokoh dimainkan, minigame, transisi), daftar minigame baru, sumber, bagian rekaan.
4. Rekaman suara (opsional): baris baru tidak punya rekaman ElevenLabs sehingga memakai suara peramban; catat daftar baris yang perlu direkam (lihat `scripts/vo/plan.json`).

## 8. Verifikasi (wajib sebelum selesai)

- `npx tsc -b`, `npm run lint`, `npm run build` tanpa error.
- Jalankan `npm run dev`, lalu cek di peramban: setiap babak bisa dimasuki (`window.__game.getState().enterRoom(i)`), cutscene tidak menampilkan kamera menembus/membelakangi tokoh, minigame bisa diselesaikan, kuis muncul, arsip tampil.
- Cek ulang setiap fakta di kartu tempat, arsip, dan kuis terhadap sumbernya.
- Laporkan ke pengguna: daftar babak, minigame baru, peta baru, tokoh placeholder, dan bagian yang merupakan dramatisasi.

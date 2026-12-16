# Perbaikan v2.2 — Peristiwa Rengasdengklok

## Tokoh & animasi
- **Pose duduk**: NPC dengan `pose: 'sit'` otomatis duduk di kursi (kursi dipasang sendiri, kecuali `noChair`). Dipakai di babak 3, 5, 6, 7, 8.
- **Gestur** (`gesture` pada aksi cutscene): menunjuk, mengepal, menarik, menyerahkan, mengetik, melambai, mengangguk, menggeleng, menunduk, menulis, memotret.
- **Ekspresi** (`mood`): emote di atas kepala tokoh 3D dan ekspresi wajah (alis, mulut, air mata, keringat) di potret dialog.

## Dialog babak 3 & 6
- Kuis dialog berbentuk adegan: kartu pilihan di atas kotak dialog, potret besar berekspresi, kamera menyorot pembicara.
- Setelah memilih, hanya tanggapan yang ditampilkan.

## Ruangan
- Lantai prosedural: tegel, parket, papan, marmer, catur, ubin lab, tanah, rumput, jalan, batu.
- Dinding: plester, lambris, kertas dinding, panel kayu, gedek, ubin, museum.
- Sekat ruangan (`theme.partitions`), boleh berpintu yang bisa dibuka lewat cutscene.
- Sekitar 40 perabot baru (sofa, piano, jam besar, tangga, altar, sumur, kandang ayam, vitrin, telepon meja, keranjang sampah, dll.). Kasur dihapus dari semua babak.

## Minigame
- **Babak 4: menyetir mobil rombongan** (`type: 'drive'`). Hindari lubang, gerobak, kerbau, truk patroli, dan palang. Di pos jaga, matikan lampu (F) dan pelan-pelan saat lampu sorot lewat.
- **Babak 7: telepon putar.** Cari nomor di buku telepon, putar piringannya angka demi angka. Ada tiga panggilan: Hotel Des Indes, Laksamana Maeda, lalu para pemuda di Menteng.
- **Babak 8.2:** Sayuti terlihat mengetik selama minigame.

## Cutscene & alur
- 1.1: pintu Asrama Menteng 31 dibuka dan ditutup.
- 3: Wikana mengepal, Bung Karno bangkit dari kursi ("Ini batang leherku!"), Hatta berdiri menolak, lalu para pemuda pergi.
- 4: penjemputan di Pegangsaan 56 (pintu dibuka, Bung Karno didesak dan digiring ke mobil, pintu mobil dibuka dan ditutup).
- 5: babak ini kini berlangsung di halaman. Barang dibawa ke rumah sebelah, ada adegan menaruh barang, lalu Raka mengintip dari balik pintu sementara kamera bergerak masuk.
- 6: dijelaskan peran Maeda (lewat telepon Sudiro). Raka menyaksikan jaminan Soebardjo dari Rengasdengklok.
- 8.1: Bung Karno menyerahkan konsep naskah kepada Sayuti.
- 8.2: setelah mengetik ada "video" mesin tik. Lalu naskah ditandatangani, konsep tulisan tangan dibuang ke keranjang, dan B.M. Diah memungutnya. Ini menutup plot hole "kenapa hampir dibuang".
- 9.2: Frans Mendur memotret, dengan efek cekrek, kilat, dan hasil foto sepia dari adegan 3D.
- Transisi babak 5 dan 6 kini beranimasi (peta rute dengan mobil, layar terbelah dengan jam).
- Peran lain (Wikana, Singgih, Soebardjo, Sayuti, Latief) diperkenalkan dengan latar belakang singkat.

## Layar akhir
- Galeri **Tokoh dalam Peristiwa**: 22 tokoh. Klik satu tokoh untuk melihat biografi singkat, foto asli, dan foto karakter.
- Foto asli diambil dari Wikipedia/Wikimedia Commons, jadi perlu internet.
- Untuk memakai foto sendiri (offline), letakkan file di `public/foto-asli/<id>.jpg`; file lokal ini diutamakan.

## Belum diubah
- Minigame radio (1.2), kurir alasan (2), susun naskah (8.1), dan irama bendera (9.2) masih memakai mekanik lama.

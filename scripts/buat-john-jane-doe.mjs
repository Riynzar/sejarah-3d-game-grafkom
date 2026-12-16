// Jalankan dari akar repo: node scripts/buat-john-jane-doe.mjs
// Membuat model placeholder umum: public/models/karakter/john_doe.glb (laki-laki) dan jane_doe.glb (perempuan).
// Dipakai untuk tokoh yang belum punya model asli, dan untuk avatar pemain (Edit Skin).
//
// Konvensi nama (dibaca oleh src/components/3d/characters/avatar.ts):
//   - Bagian yang dianimasikan: Badan, Kepala, Lengan_Kiri, Lengan_Kanan, Kaki_Kiri, Kaki_Kanan, Mulut, Kelopak_Mata
//   - Varian (hanya satu per kelompok yang tampil): Rambut_<gaya>, Atas_<gaya>, Bawah_<gaya>, Sepatu_<gaya>
//   - Aksesori (boleh lebih dari satu): Aks_<nama>
//   - Nama material = slot warna: Kulit, Rambut, Atas, Atas2, Bawah, Sepatu, Aks, Mata, Mulut
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import fs from 'node:fs';

globalThis.FileReader = class {
  readAsArrayBuffer(b) { b.arrayBuffer().then((r) => { this.result = r; this.onloadend?.(); this.onload?.({ target: this }); }); }
  readAsDataURL(b) { b.arrayBuffer().then((r) => { this.result = 'data:application/octet-stream;base64,' + Buffer.from(r).toString('base64'); this.onloadend?.(); this.onload?.({ target: this }); }); }
};

const DEF = { Kulit: '#E0B48A', Rambut: '#1E1814', Atas: '#F2EFE6', Atas2: '#B3261E', Bawah: '#4E433A', Sepatu: '#2B211A', Aks: '#2B2B2B', Mata: '#1A1410', Mulut: '#5A1E1A' };
const MATS = Object.fromEntries(Object.entries(DEF).map(([k, c]) => {
  const m = new THREE.MeshStandardMaterial({ color: c, roughness: k === 'Mata' ? 0.3 : 0.85, metalness: 0.03 });
  m.name = k;
  return [k, m];
}));

const rbox = (w, h, d, slot, r = 0.04) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)), MATS[slot]);
const at = (mesh, x, y, z) => { mesh.position.set(x, y, z); return mesh; };
const group = (name, ...children) => { const g = new THREE.Group(); g.name = name; children.forEach((c) => g.add(c)); return g; };

function build(female) {
  const sh = female ? 0.24 : 0.27; // lebar bahu
  const root = group(female ? 'Jane_Doe' : 'John_Doe');
  const badan = group('Badan'); root.add(badan);

  // ---- Kaki: kulit selalu ada, celana/rok/sepatu varian ----
  for (const [n, x] of [['Kaki_Kiri', 0.09], ['Kaki_Kanan', -0.09]]) {
    const g = group(n); g.position.set(x, 0.34, 0);
    g.add(at(rbox(0.13, 0.3, 0.15, 'Kulit'), 0, -0.16, 0));
    g.add(group('Bawah_panjang', at(rbox(0.155, 0.31, 0.175, 'Bawah'), 0, -0.155, 0)));
    g.add(group('Bawah_pendek', at(rbox(0.155, 0.15, 0.175, 'Bawah'), 0, -0.075, 0)));
    g.add(group('Bawah_rok')); // rok menempel di badan
    g.add(group('Bawah_sarung'));
    g.add(group('Sepatu_sneaker', at(rbox(0.16, 0.07, 0.22, 'Sepatu', 0.025), 0, -0.31, 0.025), at(rbox(0.165, 0.02, 0.225, 'Atas', 0.008), 0, -0.345, 0.025)));
    g.add(group('Sepatu_sandal', at(rbox(0.16, 0.025, 0.21, 'Sepatu', 0.01), 0, -0.335, 0.02), at(rbox(0.14, 0.02, 0.03, 'Sepatu', 0.008), 0, -0.31, 0.06)));
    g.add(group('Sepatu_boot', at(rbox(0.165, 0.16, 0.2, 'Sepatu', 0.03), 0, -0.27, 0.02)));
    g.add(group('Sepatu_pantofel', at(rbox(0.15, 0.06, 0.22, 'Sepatu', 0.03), 0, -0.315, 0.03)));
    badan.add(g);
  }
  // Rok & sarung di badan
  badan.add(group('Bawah_rok', at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.24, 16), MATS.Bawah), 0, 0.27, 0)));
  badan.add(group('Bawah_sarung', at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.4, 16), MATS.Bawah), 0, 0.2, 0)));

  // ---- Badan atas: varian baju ----
  const torsoW = sh * 2 - 0.12;
  const torso = (slot) => at(rbox(torsoW, 0.4, 0.27, slot, 0.07), 0, 0.55, 0);
  badan.add(group('Atas_kaos', torso('Atas'), at(rbox(0.14, 0.03, 0.02, 'Kulit', 0.01), 0, 0.735, 0.13)));
  badan.add(group('Atas_kemeja', torso('Atas'),
    at(rbox(0.09, 0.06, 0.03, 'Atas', 0.01), -0.05, 0.73, 0.13), at(rbox(0.09, 0.06, 0.03, 'Atas', 0.01), 0.05, 0.73, 0.13),
    ...[0.66, 0.58, 0.5, 0.42].map((y) => at(new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), MATS.Atas2), 0, y, 0.14))));
  badan.add(group('Atas_seragam', torso('Atas'),
    at(rbox(0.1, 0.06, 0.03, 'Atas', 0.01), -0.055, 0.73, 0.13), at(rbox(0.1, 0.06, 0.03, 'Atas', 0.01), 0.055, 0.73, 0.13),
    at(rbox(0.07, 0.05, 0.02, 'Atas2', 0.01), -0.1, 0.62, 0.14)));
  badan.add(group('Atas_batik', torso('Atas'),
    ...[0.68, 0.6, 0.52, 0.44].map((y, i) => at(rbox(torsoW - 0.02, 0.025, 0.275, 'Atas2', 0.01), 0, y + (i % 2) * 0.01, 0))));
  badan.add(group('Atas_jaket', torso('Atas'),
    at(rbox(0.025, 0.38, 0.02, 'Atas2', 0.008), 0, 0.55, 0.14), at(rbox(torsoW + 0.02, 0.06, 0.29, 'Atas2', 0.02), 0, 0.37, 0)));
  badan.add(group('Atas_kebaya', torso('Atas'),
    at(rbox(0.05, 0.36, 0.02, 'Atas2', 0.01), -0.05, 0.55, 0.14), at(rbox(0.05, 0.36, 0.02, 'Atas2', 0.01), 0.05, 0.55, 0.14)));

  // ---- Lengan: lengan baju sesuai varian ----
  for (const [n, x] of [['Lengan_Kiri', sh], ['Lengan_Kanan', -sh]]) {
    const g = group(n); g.position.set(x, 0.72, 0);
    g.add(at(rbox(0.1, 0.3, 0.12, 'Kulit'), 0, -0.15, 0));
    g.add(at(rbox(0.105, 0.085, 0.115, 'Kulit', 0.03), 0, -0.33, 0));
    g.add(group('Atas_kaos', at(rbox(0.125, 0.13, 0.145, 'Atas'), 0, -0.05, 0)));
    for (const v of ['kemeja', 'seragam', 'batik', 'kebaya']) g.add(group(`Atas_${v}`, at(rbox(0.12, 0.31, 0.14, 'Atas'), 0, -0.15, 0)));
    g.add(group('Atas_jaket', at(rbox(0.13, 0.31, 0.15, 'Atas'), 0, -0.15, 0), at(rbox(0.132, 0.04, 0.152, 'Atas2', 0.01), 0, -0.29, 0)));
    // Aksesori di tangan: tidak ada
    badan.add(g);
  }

  // ---- Kepala ----
  const kepala = group('Kepala'); kepala.position.y = 0.76; badan.add(kepala);
  kepala.add(at(rbox(0.6, 0.56, 0.54, 'Kulit', 0.13), 0, 0.3, 0));
  // Rambut: varian
  const cap = (h = 0.16) => at(rbox(0.63, h, 0.57, 'Rambut', 0.07), 0, 0.53, -0.005);
  const back = (h, y = 0.36) => at(rbox(0.62, h, 0.12, 'Rambut', 0.05), 0, y, -0.25);
  kepala.add(group('Rambut_pendek', cap(), back(0.34)));
  kepala.add(group('Rambut_jabrik', cap(0.12), back(0.3), ...[-0.2, -0.07, 0.07, 0.2].map((x, i) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 4), MATS.Rambut); m.position.set(x, 0.66, 0.05 - (i % 2) * 0.08); m.rotation.z = -x * 0.8; return m;
  })));
  kepala.add(group('Rambut_belah', cap(), back(0.34), at(rbox(0.32, 0.08, 0.1, 'Rambut', 0.04), 0.14, 0.5, 0.25)));
  kepala.add(group('Rambut_panjang', cap(), at(rbox(0.66, 0.62, 0.16, 'Rambut', 0.06), 0, 0.22, -0.24),
    at(rbox(0.07, 0.5, 0.36, 'Rambut', 0.03), 0.31, 0.25, -0.05), at(rbox(0.07, 0.5, 0.36, 'Rambut', 0.03), -0.31, 0.25, -0.05)));
  kepala.add(group('Rambut_kuncir', cap(), back(0.3), at(new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), MATS.Rambut), 0, 0.45, -0.34),
    at(rbox(0.12, 0.3, 0.12, 'Rambut', 0.05), 0, 0.28, -0.38)));
  kepala.add(group('Rambut_sanggul', cap(), back(0.3), at(new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), MATS.Rambut), 0, 0.45, -0.33)));
  kepala.add(group('Rambut_kerudung', at(rbox(0.7, 0.7, 0.5, 'Rambut', 0.16), 0, 0.36, -0.1), at(rbox(0.66, 0.2, 0.42, 'Rambut', 0.08), 0, 0.02, -0.03),
    at(rbox(0.6, 0.06, 0.1, 'Rambut', 0.03), 0, 0.58, 0.24)));
  kepala.add(group('Rambut_botak'));

  // Wajah
  for (const x of [0.13, -0.13]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), MATS.Mata); e.scale.set(0.9, 1.25, 0.5); e.position.set(x, 0.33, 0.27); kepala.add(e);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 5), new THREE.MeshBasicMaterial({ color: '#ffffff' })); hl.position.set(x + 0.015, 0.355, 0.292); kepala.add(hl);
    kepala.add(at(rbox(0.12, 0.028, 0.02, 'Rambut', 0.01), x, 0.43, 0.275));
    if (female) { const lash = rbox(0.11, 0.015, 0.015, 'Mata', 0.006); lash.position.set(x + (x > 0 ? 0.01 : -0.01), 0.39, 0.28); kepala.add(lash); }
  }
  const pipi = new THREE.MeshStandardMaterial({ color: '#E98F86', roughness: 1, transparent: true, opacity: 0.55 }); pipi.name = 'Pipi';
  for (const x of [0.2, -0.2]) { const c = new THREE.Mesh(new THREE.CircleGeometry(0.04, 12), pipi); c.position.set(x, 0.24, 0.272); kepala.add(c); }
  const kel = group('Kelopak_Mata'); kel.position.set(0, 0.4, 0.285); kepala.add(kel);
  for (const x of [0.13, -0.13]) kel.add(at(rbox(0.13, 0.15, 0.02, 'Kulit', 0.01), x, -0.07, 0));
  kel.scale.y = 0.001;
  const mulut = group('Mulut'); mulut.position.set(0, 0.19, 0.275); kepala.add(mulut);
  mulut.add(rbox(0.13, 0.07, 0.02, 'Mulut', 0.01)); mulut.scale.y = 0.001;
  kepala.add(at(rbox(0.1, 0.015, 0.01, 'Mulut', 0.004), 0, 0.19, 0.272));

  // Aksesori
  kepala.add(group('Aks_kacamata', ...[0.13, -0.13].map((x) => at(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 20), MATS.Aks), x, 0.33, 0.29)),
    at(rbox(0.08, 0.015, 0.015, 'Aks', 0.005), 0, 0.34, 0.29)));
  kepala.add(group('Aks_peci', at(rbox(0.58, 0.16, 0.52, 'Aks', 0.03), 0, 0.65, 0)));
  kepala.add(group('Aks_topi', at(rbox(0.62, 0.14, 0.58, 'Aks', 0.06), 0, 0.64, 0), at(rbox(0.5, 0.03, 0.22, 'Aks', 0.01), 0, 0.58, 0.33)));
  kepala.add(group('Aks_topi_militer', at(rbox(0.62, 0.14, 0.58, 'Aks', 0.04), 0, 0.64, 0), at(rbox(0.5, 0.03, 0.18, 'Aks', 0.01), 0, 0.58, 0.32),
    at(rbox(0.66, 0.06, 0.1, 'Aks', 0.02), 0, 0.48, -0.3)));
  kepala.add(group('Aks_ikat_kepala', at(rbox(0.63, 0.07, 0.57, 'Atas2', 0.02), 0, 0.5, 0)));
  badan.add(group('Aks_dasi', at(rbox(0.06, 0.22, 0.02, 'Atas2', 0.01), 0, 0.6, 0.145)));
  badan.add(group('Aks_syal', at(rbox(torsoW + 0.04, 0.08, 0.31, 'Aks', 0.03), 0, 0.72, 0), at(rbox(0.08, 0.2, 0.03, 'Aks', 0.02), 0.08, 0.6, 0.15)));
  badan.add(group('Aks_ransel', at(rbox(0.34, 0.36, 0.14, 'Aks', 0.06), 0, 0.56, -0.2), at(rbox(0.26, 0.1, 0.06, 'Aks', 0.03), 0, 0.46, -0.28)));
  badan.add(group('Aks_selempang', (() => { const m = rbox(0.06, 0.5, 0.29, 'Atas2', 0.02); m.position.set(0, 0.56, 0); m.rotation.z = 0.7; return m; })()));
  return root;
}

const exp = new GLTFExporter();
for (const [id, female] of [['john_doe', false], ['jane_doe', true]]) {
  const scene = new THREE.Scene(); scene.add(build(female));
  const buf = await new Promise((res, rej) => exp.parse(scene, res, rej, { binary: true }));
  fs.writeFileSync(`public/models/karakter/${id}.glb`, Buffer.from(buf));
  console.log(id, buf.byteLength);
}

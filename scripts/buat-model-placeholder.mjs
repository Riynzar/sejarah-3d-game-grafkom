// Jalankan dari akar repo: node scripts/buat-model-placeholder.mjs
// Hasil: public/models/karakter/<id>.glb untuk tokoh yang belum punya model asli.
// Tokoh dengan model asli JANGAN dimasukkan ke placeholder-tokoh.json (file aslinya akan tertimpa).
// Membuat model placeholder .glb (rig sederhana, nama bagian sama dengan model tokoh asli).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import fs from 'node:fs';

globalThis.FileReader = class {
  readAsArrayBuffer(b) { b.arrayBuffer().then((r) => { this.result = r; this.onloadend?.(); this.onload?.({ target: this }); }); }
  readAsDataURL(b) { b.arrayBuffer().then((r) => { this.result = 'data:application/octet-stream;base64,' + Buffer.from(r).toString('base64'); this.onloadend?.(); this.onload?.({ target: this }); }); }
};

const mat = (c, rough = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0.05 });
const box = (w, h, d, c, r = 0.04) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), mat(c));

function build(L) {
  const skin = L.skin ?? '#E0B48A';
  const root = new THREE.Group(); root.name = 'Placeholder';
  const badan = new THREE.Group(); badan.name = 'Badan'; root.add(badan);
  // kaki (pivot di pinggul)
  for (const [n, x] of [['Kaki_Kiri', 0.09], ['Kaki_Kanan', -0.09]]) {
    const g = new THREE.Group(); g.name = n; g.position.set(x, 0.34, 0);
    const leg = box(0.15, 0.3, 0.17, L.pants); leg.position.y = -0.16; g.add(leg);
    const shoe = box(0.16, 0.06, 0.2, '#2B211A', 0.02); shoe.position.set(0, -0.31, 0.02); g.add(shoe);
    badan.add(g);
  }
  const body = box(0.42, 0.4, 0.27, L.shirt, 0.07); body.position.y = 0.55; badan.add(body);
  if (L.accessory === 'tie' || L.accessory === 'glasses_tie') { const t = box(0.06, 0.22, 0.02, '#5A2A22', 0.01); t.position.set(0, 0.6, 0.145); badan.add(t); }
  // lengan (pivot di bahu)
  for (const [n, x] of [['Lengan_Kiri', 0.27], ['Lengan_Kanan', -0.27]]) {
    const g = new THREE.Group(); g.name = n; g.position.set(x, 0.72, 0);
    const arm = box(0.12, 0.32, 0.14, L.shirt); arm.position.y = -0.15; g.add(arm);
    const hand = box(0.11, 0.09, 0.12, skin, 0.03); hand.position.y = -0.34; g.add(hand);
    badan.add(g);
  }
  // kepala (pivot di leher)
  const kepala = new THREE.Group(); kepala.name = 'Kepala'; kepala.position.y = 0.76; badan.add(kepala);
  const head = box(0.6, 0.56, 0.54, skin, 0.12); head.position.y = 0.3; kepala.add(head);
  const hairC = L.hair ?? '#1E1814';
  if (L.hat !== 'kerudung') { const hair = box(0.62, 0.16, 0.56, hairC, 0.06); hair.position.y = 0.55; kepala.add(hair); const back = box(0.62, 0.36, 0.1, hairC, 0.05); back.position.set(0, 0.38, -0.25); kepala.add(back); }
  const fz = L.hat === 'kerudung' ? 0.05 : 0; // wajah sedikit maju bila berkerudung
  const eyeM = mat('#1A1410', 0.3);
  for (const x of [0.13, -0.13]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), eyeM); e.scale.set(0.9, 1.25, 0.5); e.position.set(x, 0.33, 0.27 + fz); kepala.add(e);
    const brow = box(0.12, 0.03, 0.02, hairC, 0.01); brow.position.set(x, 0.43, 0.275 + fz); kepala.add(brow);
  }
  if (L.accessory === 'glasses' || L.accessory === 'glasses_tie') {
    for (const x of [0.13, -0.13]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 20), mat('#2B2B2B', 0.4)); r.position.set(x, 0.33, 0.285 + fz); kepala.add(r); }
  }
  // Kelopak mata (skala y 0.001 = terbuka, 1 = berkedip)
  const kel = new THREE.Group(); kel.name = 'Kelopak_Mata'; kel.position.set(0, 0.4, 0.285 + fz); kepala.add(kel);
  for (const x of [0.13, -0.13]) { const lid = box(0.13, 0.15, 0.02, skin, 0.01); lid.position.set(x, -0.07, 0); kel.add(lid); }
  kel.scale.y = 0.001;
  // Mulut (skala y 0.001 = tertutup)
  const mulut = new THREE.Group(); mulut.name = 'Mulut'; mulut.position.set(0, 0.2, 0.275 + fz); kepala.add(mulut);
  const m = box(0.13, 0.07, 0.02, '#5A1E1A', 0.01); mulut.add(m); mulut.scale.y = 0.001;
  const smile = box(0.1, 0.015, 0.01, '#6B3A2C', 0.004); smile.position.set(0, 0.2, 0.272 + fz); kepala.add(smile);
  // topi
  const hc = L.hatColor ?? '#221E1B';
  if (L.hat === 'peci') { const p = box(0.56, 0.16, 0.5, hc, 0.03); p.position.y = 0.64; kepala.add(p); }
  if (L.hat === 'headband') { const p = box(0.63, 0.07, 0.57, '#B3261E', 0.02); p.position.y = 0.5; kepala.add(p); }
  if (L.hat === 'blangkon') { const p = box(0.62, 0.15, 0.56, hc, 0.06); p.position.y = 0.62; kepala.add(p); }
  if (L.hat === 'kerudung') { const p = box(0.7, 0.7, 0.5, hc, 0.16); p.position.set(0, 0.36, -0.1); kepala.add(p); const chin = box(0.62, 0.14, 0.4, hc, 0.06); chin.position.set(0, 0.03, -0.02); kepala.add(chin); head.scale.set(0.86, 0.86, 1); head.position.set(0, 0.32, 0.05); }
  if (L.hat === 'army_cap' || L.hat === 'peta_cap') { const p = box(0.62, 0.14, 0.58, hc, 0.04); p.position.y = 0.64; kepala.add(p); const v = box(0.5, 0.03, 0.18, hc, 0.01); v.position.set(0, 0.58, 0.32); kepala.add(v); }
  return root;
}

const exp = new GLTFExporter();
const list = JSON.parse(fs.readFileSync(process.argv[2] ?? "scripts/placeholder-tokoh.json", "utf8"));
for (const [id, look] of Object.entries(list)) {
  const scene = new THREE.Scene(); scene.add(build(look));
  const buf = await new Promise((res, rej) => exp.parse(scene, res, rej, { binary: true }));
  fs.writeFileSync(`public/models/karakter/${id}.glb`, Buffer.from(buf));
  console.log(id, buf.byteLength);
}

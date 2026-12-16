import { Color, type Material, type Mesh, type MeshStandardMaterial, type Object3D } from 'three';
import type { AvatarConfig } from '../../../data/avatar';

/**
 * Terapkan avatar ke model John/Jane Doe hasil clone:
 * tampilkan satu varian per kelompok (Rambut_, Atas_, Bawah_, Sepatu_), aksesori Aks_ sesuai daftar,
 * lalu warnai material per slot (Kulit, Rambut, Atas, Atas2, Bawah, Sepatu, Aks).
 * Material di-clone per model supaya warna tokoh lain tidak ikut berubah.
 */
export function applyAvatar(root: Object3D, a: AvatarConfig) {
  const want: Record<string, string> = { Rambut_: a.hair, Atas_: a.top, Bawah_: a.bottom, Sepatu_: a.shoes };
  root.traverse((o) => {
    const n = o.name;
    for (const prefix in want) {
      if (n.startsWith(prefix)) o.visible = n === prefix + want[prefix];
    }
    if (n.startsWith('Aks_')) o.visible = a.acc.includes(n.slice(4) as never);
  });
  const colors: Record<string, string> = {
    Kulit: a.skin,
    Rambut: a.hairColor,
    Atas: a.topColor,
    Atas2: a.accent,
    Bawah: a.bottomColor,
    Sepatu: a.shoesColor,
    Aks: a.accColor,
  };
  const cache = new Map<string, Material>();
  root.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    const mat = mesh.material as MeshStandardMaterial;
    const c = colors[mat.name];
    if (!c) return;
    let m = cache.get(mat.name);
    if (!m) {
      const cl = mat.clone() as MeshStandardMaterial;
      cl.color = new Color(c);
      m = cl;
      cache.set(mat.name, m);
    }
    mesh.material = m;
  });
}

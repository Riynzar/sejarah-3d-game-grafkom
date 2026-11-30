import type { PropDef, PropType } from '../../../data/types';
import type { AABB } from '../../../store/runtime';

interface Footprint {
  w: number;
  d: number;
  blocksSight: boolean;
  collide: boolean;
}

/** Ukuran tapak (lebar x kedalaman, skala 1) setiap properti untuk collider & garis pandang. */
export const FOOTPRINTS: Record<PropType, Footprint> = {
  desk: { w: 1.6, d: 0.8, blocksSight: false, collide: true },
  table: { w: 1.2, d: 1.2, blocksSight: false, collide: true },
  long_table: { w: 3.0, d: 1.1, blocksSight: false, collide: true },
  chair: { w: 0.5, d: 0.5, blocksSight: false, collide: true },
  cabinet: { w: 0.9, d: 0.5, blocksSight: true, collide: true },
  shelf: { w: 1.6, d: 0.45, blocksSight: true, collide: true },
  jar_shelf: { w: 1.6, d: 0.45, blocksSight: true, collide: true },
  radio: { w: 0.6, d: 0.4, blocksSight: false, collide: true },
  typewriter: { w: 1.2, d: 0.7, blocksSight: false, collide: true },
  lamp_post: { w: 0.3, d: 0.3, blocksSight: false, collide: true },
  crate: { w: 0.9, d: 0.9, blocksSight: true, collide: true },
  barrel: { w: 0.7, d: 0.7, blocksSight: true, collide: true },
  bamboo_cluster: { w: 1.3, d: 1.3, blocksSight: true, collide: true },
  tree: { w: 0.7, d: 0.7, blocksSight: true, collide: true },
  house: { w: 5, d: 4, blocksSight: true, collide: true },
  fence: { w: 3, d: 0.2, blocksSight: false, collide: true },
  car: { w: 3.4, d: 1.5, blocksSight: true, collide: true },
  rug: { w: 3, d: 2, blocksSight: false, collide: false },
  plant: { w: 0.5, d: 0.5, blocksSight: false, collide: true },
  lab_bench: { w: 2.4, d: 0.9, blocksSight: false, collide: true },
  bed: { w: 2, d: 1.1, blocksSight: false, collide: true },
  microphone: { w: 0.3, d: 0.3, blocksSight: false, collide: true },
  gate: { w: 0.4, d: 0.4, blocksSight: false, collide: false },
  paper_stack: { w: 0.4, d: 0.4, blocksSight: false, collide: false },
};

export function propCollider(p: PropDef): AABB | null {
  const fp = FOOTPRINTS[p.type];
  if (!fp.collide || p.noCollide) return null;
  const s = p.scale ?? 1;
  const r = ((p.rotation ?? 0) * Math.PI) / 180;
  const hw = (fp.w * s) / 2;
  const hd = (fp.d * s) / 2;
  const ex = Math.abs(Math.cos(r)) * hw + Math.abs(Math.sin(r)) * hd;
  const ez = Math.abs(Math.sin(r)) * hw + Math.abs(Math.cos(r)) * hd;
  const [x, z] = p.position;
  return { minX: x - ex, maxX: x + ex, minZ: z - ez, maxZ: z + ez, blocksSight: fp.blocksSight };
}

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
  sofa: { w: 1.8, d: 0.8, blocksSight: false, collide: true },
  armchair: { w: 0.8, d: 0.75, blocksSight: false, collide: true },
  coffee_table: { w: 1.0, d: 0.6, blocksSight: false, collide: true },
  bookshelf: { w: 1.4, d: 0.42, blocksSight: true, collide: true },
  wall_clock: { w: 0.5, d: 0.35, blocksSight: true, collide: true },
  frame: { w: 0.9, d: 0.1, blocksSight: false, collide: false },
  sideboard: { w: 1.6, d: 0.5, blocksSight: false, collide: true },
  piano: { w: 1.5, d: 0.6, blocksSight: true, collide: true },
  stairs: { w: 1.2, d: 2.8, blocksSight: true, collide: true },
  bench: { w: 1.6, d: 0.42, blocksSight: false, collide: true },
  bale: { w: 1.8, d: 1.1, blocksSight: false, collide: true },
  altar: { w: 1.2, d: 0.5, blocksSight: false, collide: true },
  gentong: { w: 0.7, d: 0.7, blocksSight: false, collide: true },
  sack: { w: 0.5, d: 0.4, blocksSight: false, collide: true },
  stove: { w: 0.9, d: 0.55, blocksSight: false, collide: true },
  vitrine: { w: 1.2, d: 0.6, blocksSight: false, collide: true },
  stanchion: { w: 1.8, d: 0.25, blocksSight: false, collide: true },
  info_panel: { w: 1.0, d: 0.4, blocksSight: true, collide: true },
  notice_board: { w: 1.2, d: 0.2, blocksSight: true, collide: true },
  microscope: { w: 0.7, d: 0.5, blocksSight: false, collide: true },
  sink: { w: 0.9, d: 0.55, blocksSight: false, collide: true },
  podium: { w: 0.7, d: 0.5, blocksSight: false, collide: true },
  phone_table: { w: 0.6, d: 0.45, blocksSight: false, collide: true },
  filing_cabinet: { w: 0.55, d: 0.6, blocksSight: true, collide: true },
  hat_rack: { w: 0.35, d: 0.35, blocksSight: false, collide: true },
  wastebasket: { w: 0.4, d: 0.4, blocksSight: false, collide: false },
  standing_lamp: { w: 0.35, d: 0.35, blocksSight: false, collide: true },
  bicycle: { w: 1.6, d: 0.4, blocksSight: false, collide: true },
  well: { w: 1.3, d: 1.3, blocksSight: false, collide: true },
  chicken_coop: { w: 1.1, d: 0.8, blocksSight: true, collide: true },
  haystack: { w: 1.4, d: 1.4, blocksSight: true, collide: true },
  cart: { w: 2.2, d: 1.1, blocksSight: true, collide: true },
  veranda: { w: 5.6, d: 0.4, blocksSight: true, collide: true },
  door: { w: 1.3, d: 0.2, blocksSight: false, collide: false },
  window_wall: { w: 1.2, d: 0.1, blocksSight: false, collide: false },
  flag_pole_bamboo: { w: 0.3, d: 0.3, blocksSight: false, collide: true },
  radio_set: { w: 0.6, d: 0.45, blocksSight: false, collide: true },
  lantern: { w: 0.25, d: 0.25, blocksSight: false, collide: false },
  rice_field: { w: 3, d: 3, blocksSight: false, collide: false },
  shop_front: { w: 4.0, d: 1.2, blocksSight: true, collide: true },
  banner: { w: 2.7, d: 0.2, blocksSight: false, collide: false },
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

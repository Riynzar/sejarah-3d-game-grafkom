import { useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { runtime } from '../../../store/runtime';

/**
 * Engsel yang berputar (sumbu Y) saat `runtime.flags` berisi `flag`.
 * Dipakai untuk pintu rumah, pintu sekat, pintu mobil, dsb.
 */
export function FlagHinge({
  flag,
  position,
  open,
  children,
  axis = 'y',
}: {
  flag?: string;
  position?: [number, number, number];
  /** Sudut terbuka (radian). */
  open: number;
  children: ReactNode;
  axis?: 'x' | 'y';
}) {
  const g = useRef<Group>(null);
  useFrame((_, dt) => {
    if (!g.current) return;
    const target = flag && runtime.flags.has(flag) ? open : 0;
    const r = g.current.rotation;
    const cur = axis === 'y' ? r.y : r.x;
    const next = cur + (target - cur) * (1 - Math.exp(-Math.min(dt, 0.05) * 3.5));
    if (axis === 'y') r.y = next;
    else r.x = next;
  });
  return (
    <group ref={g} position={position}>
      {children}
    </group>
  );
}

/** True bila flag aktif (dibaca tiap frame). */
export function useFlag(flag: string | undefined) {
  return !!flag && runtime.flags.has(flag);
}

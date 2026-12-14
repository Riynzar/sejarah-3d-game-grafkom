import { useRef } from 'react';
import { Check, Search } from 'lucide-react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { RoomDef } from '../../../data/types';
import { sfx } from '../../../audio/sfx';
import { consumeInspectAction } from '../../../store/inputState';
import { dist2D, runtime } from '../../../store/runtime';
import { useGameStore } from '../../../store/useGameStore';
import { WorldLabel } from '../world/WorldLabels';
import { mechanicRunning } from './common';

const RADIUS = 1.35;

/**
 * Benda yang bisa dilihat (tidak masuk tas, tidak hilang dari peta).
 * Dekati lalu tekan aksi: close-up benda + dialog tentang benda itu.
 */
export function InspectablesLayer({ room }: { room: RoomDef }) {
  const list = room.inspectables ?? [];
  const inspected = useGameStore((s) => s.inspected);
  const marks = useRef<Record<string, Group | null>>({});

  useFrame(() => {
    const t = runtime.time;
    for (const it of list) {
      const g = marks.current[it.id];
      if (g) g.position.y = 1.35 + Math.sin(t * 3 + it.position[0]) * 0.07;
    }
    if (!mechanicRunning() || list.length === 0) {
      runtime.inspectNear = null;
      return;
    }
    const p = runtime.player;
    let near: (typeof list)[number] | null = null;
    let best = RADIUS;
    for (const it of list) {
      const d = dist2D(p.x, p.z, it.position[0], it.position[1]);
      if (d < best) {
        best = d;
        near = it;
      }
    }
    const store = useGameStore.getState();
    runtime.inspectNear = near?.id ?? null;
    store.setInspectPrompt(near ? `[E] Lihat ${near.label}` : null);
    if (near && consumeInspectAction()) {
      sfx.tick();
      store.markInspected(near.id);
      store.openTalk(near.dialog, near.closeup);
      runtime.inspectNear = null;
    }
  });

  return (
    <group>
      {list.map((it) => {
        const seen = inspected.includes(it.id);
        return (
          <group key={it.id} position={[it.position[0], 0, it.position[1]]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
              <ringGeometry args={[0.38, 0.48, 28]} />
              <meshBasicMaterial color={seen ? '#8C7A62' : '#6FA0C8'} transparent opacity={0.8} />
            </mesh>
            <group ref={(g) => { marks.current[it.id] = g; }} position={[0, 1.35, 0]}>
              <WorldLabel position={[0, 0, 0]} center>
                <div className={`inspect-label ${seen ? 'border-forest bg-forest-light text-forest-dark' : 'border-[#4f7fa6] bg-paper text-ink'}`}>
                  {seen ? <Check size={15} strokeWidth={3} /> : <Search size={15} />}
                  <span>{it.label}</span>
                </div>
              </WorldLabel>
            </group>
          </group>
        );
      })}
    </group>
  );
}

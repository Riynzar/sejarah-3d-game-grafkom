import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, Mesh } from 'three';
import type { NPCDef } from '../../data/types';
import { dampAngle, dist2D, headingOf, runtime } from '../../store/runtime';
import { useGameStore } from '../../store/useGameStore';
import { ChibiCharacter } from './ChibiCharacter';
import { WorldLabel } from './WorldLabels';
import { Matte } from './props/Matte';

/** Tokoh sejarah low-poly + label nama + indikator interaksi (berlian kuningan). */
export function HistoricalNPC({ def }: { def: NPCDef }) {
  const group = useRef<Group>(null);
  const marker = useRef<Mesh>(null);
  const ring = useRef<Mesh>(null);
  const label = useRef<HTMLDivElement>(null);
  const isTarget = useGameStore((s) => s.activeTargets.includes(def.id));

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const st = runtime.npcs.get(def.id);
    const g = group.current;
    if (!st || !g) return;
    g.visible = st.visible;
    if (!st.visible) {
      if (label.current) label.current.style.opacity = '0';
      return;
    }
    const pd = dist2D(st.x, st.z, runtime.player.x, runtime.player.z);
    // Menoleh ke pemain saat didekati (jika tidak sedang berjalan)
    if (!def.decorative && st.speed < 0.1 && pd < 3.5) {
      st.facing = dampAngle(st.facing, headingOf(runtime.player.x - st.x, runtime.player.z - st.z), 5, dt);
    }
    g.position.set(st.x, 0, st.z);
    g.rotation.y = st.facing;

    const t = runtime.time;
    if (marker.current) {
      marker.current.position.y = 1.85 + Math.sin(t * 3) * 0.08;
      marker.current.rotation.y = t * 1.6;
    }
    if (ring.current) {
      const s = 1 + Math.sin(t * 4) * 0.08;
      ring.current.scale.set(s, s, s);
    }
    if (label.current) {
      label.current.style.opacity = isTarget || pd < 3.4 ? '1' : '0';
    }
  });

  return (
    <group ref={group}>
      <ChibiCharacter look={def.look} getSpeed={() => runtime.npcs.get(def.id)?.speed ?? 0} />
      {isTarget && (
        <>
          <mesh ref={marker} position={[0, 1.85, 0]} castShadow>
            <octahedronGeometry args={[0.14, 0]} />
            <Matte color="#B88A44" roughness={0.75} metalness={0.15} />
          </mesh>
          <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
            <ringGeometry args={[0.55, 0.68, 28]} />
            <meshBasicMaterial color="#B88A44" transparent opacity={0.9} />
          </mesh>
        </>
      )}
      {!def.decorative && (
        <WorldLabel position={[0, isTarget ? 2.22 : 1.78, 0]}>
          <div ref={label} className="npc-label" style={{ opacity: 0, transition: 'opacity 200ms' }}>
            <div
              className={`rounded-lg border px-2.5 py-0.5 text-center shadow-sm ${
                isTarget ? 'border-maroon-dark bg-maroon text-paper' : 'border-sepialine bg-paper/95 text-ink'
              }`}
            >
              <div className="text-[11px] font-bold leading-tight">{def.name}</div>
            </div>
          </div>
        </WorldLabel>
      )}
    </group>
  );
}

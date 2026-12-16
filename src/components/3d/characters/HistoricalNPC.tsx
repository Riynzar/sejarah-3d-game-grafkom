import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, Mesh } from 'three';
import type { NPCDef } from '../../../data/types';
import { dampAngle, dist2D, headingOf, runtime } from '../../../store/runtime';
import { fmtName, isGamePaused, useGameStore } from '../../../store/useGameStore';
import { speak } from '../../../audio/voice';
import { speakerId } from '../../../data/characterModels';
import { ChibiCharacter } from './ChibiCharacter';
import { applyPose } from '../world/pose';
import { withCharacterModel } from '../../../data/characterModels';
import { WorldLabel } from '../world/WorldLabels';
import { Matte } from '../props/Matte';
import { Chair } from '../props/Furniture';
import { MoodEmote } from './MoodEmote';

/** Kursi otomatis untuk tokoh yang duduk (tetap di tempat walau tokohnya berdiri & berjalan). */
export function NPCSeat({ def }: { def: NPCDef }) {
  if (def.pose !== 'sit' || def.noChair) return null;
  return (
    <group position={[def.position[0], 0, def.position[1]]} rotation={[0, ((def.facing ?? 0) * Math.PI) / 180, 0]} scale={0.82}>
      <group position={[0, 0, -0.05]}>
        <Chair color={def.chairColor} />
      </group>
    </group>
  );
}

/** Tokoh sejarah low-poly + label nama + indikator interaksi (berlian kuningan). */
export function HistoricalNPC({ def }: { def: NPCDef }) {
  const group = useRef<Group>(null);
  const body = useRef<Group>(null);
  const marker = useRef<Mesh>(null);
  const ring = useRef<Mesh>(null);
  const label = useRef<HTMLDivElement>(null);
  const isTarget = useGameStore((s) => s.activeTargets.includes(def.id));
  const labelOffset = def.pose === 'sit' ? 0.12 : 0;
  // Sapaan saat pemain mendekat
  const [bubble, setBubble] = useState<string | null>(null);
  // Gelembung sapaan disembunyikan saat cutscene/dialog supaya tidak menutupi wajah tokoh
  const paused = useGameStore(isGamePaused);
  const barkState = useRef({ inside: false, next: 0, idx: 0, hideAt: 0 });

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

    if (def.barks?.length) {
      const b = barkState.current;
      const store = useGameStore.getState();
      const running = !isGamePaused(store) && store.roomPhase === 'playing';
      const inside = pd < 2.4;
      if (running && inside && !b.inside && runtime.time >= b.next) {
        const text = fmtName(def.barks[b.idx % def.barks.length], store.playerName);
        b.idx += 1;
        b.next = runtime.time + 7;
        b.hideAt = runtime.time + Math.max(3, text.length * 0.07);
        setBubble(text);
        speak(text, speakerId(def.name, def.id) ?? def.id, { channel: 'bark', actor: def.id });
      }
      b.inside = inside;
      if (bubble && runtime.time > b.hideAt) {
        setBubble(null);
      }
    }
    // Menoleh ke pemain saat didekati (jika tidak sedang berjalan)
    applyPose(def.id, body.current, dt);
    const seated = runtime.pose.get(def.id) === 'sit' || runtime.pose.get(def.id) === 'lie';
    if (!def.decorative && st.speed < 0.1 && pd < 3.5 && !runtime.cine.active && !seated) {
      st.facing = dampAngle(st.facing, headingOf(runtime.player.x - st.x, runtime.player.z - st.z), 5, dt);
    }
    g.position.set(st.x, 0, st.z);
    g.rotation.y = st.facing;

    const t = runtime.time;
    if (marker.current) {
      marker.current.position.y = 1.85 + labelOffset + Math.sin(t * 3) * 0.08;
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
      <group ref={body}>
        <ChibiCharacter
          look={withCharacterModel(def.model ?? def.id, def.look, !def.decorative)}
          getSpeed={() => runtime.npcs.get(def.id)?.speed ?? 0}
          getTalking={() => runtime.talking.has(def.id)}
          actorId={def.id}
        />
      </group>
      <MoodEmote id={def.id} />
      {isTarget && (
        <>
          <mesh ref={marker} position={[0, 1.85 + labelOffset, 0]} castShadow>
            <octahedronGeometry args={[0.14, 0]} />
            <Matte color="#B88A44" roughness={0.75} metalness={0.15} />
          </mesh>
          <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
            <ringGeometry args={[0.55, 0.68, 28]} />
            <meshBasicMaterial color="#B88A44" transparent opacity={0.9} />
          </mesh>
        </>
      )}
      {bubble && !paused && (
        <WorldLabel position={[0, 2.55, 0]} center>
          <div className="max-w-[220px] rounded-2xl border-2 border-ink/80 bg-paper px-3 py-1.5 font-reading text-[12px] leading-snug text-ink shadow-archive animate-riseIn">
            {bubble}
          </div>
        </WorldLabel>
      )}
      {!def.decorative && (
        <WorldLabel position={[0, (isTarget ? 2.22 : 1.78) + labelOffset, 0]}>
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

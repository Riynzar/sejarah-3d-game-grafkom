import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import type { CutsceneStep } from '../../../data/types';
import { dampAngle, headingOf, runtime } from '../../../store/runtime';
import { getActiveRoom, useGameStore } from '../../../store/useGameStore';

/** Langkah cutscene yang sedang tampil (dari urutan babak atau dialog di tengah permainan). */
function currentStep(): { key: string; step: CutsceneStep } | null {
  const s = useGameStore.getState();
  if (s.talk) {
    const step = s.talk.steps[s.talk.index];
    return step ? { key: `talk-${s.talk.index}-${s.roomRunId}`, step } : null;
  }
  const phase = s.seqQueue[0];
  if (phase !== 'intro' && phase !== 'outro') return null;
  const room = getActiveRoom(s);
  const steps = phase === 'intro' ? room?.intro : room?.outro;
  const step = steps?.[s.stepIndex];
  return step ? { key: `${phase}-${s.stepIndex}-${s.roomRunId}`, step } : null;
}

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const tmp = new Vector3();
const tmpLook = new Vector3();

/**
 * Sutradara cutscene 3D: mengatur kamera sinematik (bukan pandangan atas)
 * dan menggerakkan tokoh sesuai `actions` pada langkah bertipe `shot`.
 */
export function CinematicDirector() {
  const { camera } = useThree();
  const lastKey = useRef('');

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const now = performance.now() / 1000;
    const cur = currentStep();

    if (cur && cur.key !== lastKey.current) {
      lastKey.current = cur.key;
      if (cur.step.kind === 'shot') {
        const c = cur.step.camera;
        runtime.cine.active = true;
        runtime.cine.from = c.from;
        runtime.cine.to = c.to ?? c.from;
        runtime.cine.look = c.look;
        runtime.cine.lookTo = c.lookTo ?? c.look;
        runtime.cine.t0 = now;
        runtime.cine.dur = c.duration ?? 2.5;
        for (const a of cur.step.actions ?? []) {
          const st = a.actor === 'player' ? runtime.player : runtime.npcs.get(a.actor);
          if (!st) continue;
          if (a.teleport) {
            st.x = a.teleport[0];
            st.z = a.teleport[1];
            runtime.walk.delete(a.actor);
          }
          if (a.moveTo) runtime.walk.set(a.actor, { x: a.moveTo[0], z: a.moveTo[1], speed: a.speed ?? 1.9 });
          if (a.pose) runtime.pose.set(a.actor, a.pose);
          if (a.face !== undefined) st.facing = (a.face * Math.PI) / 180;
          if (a.visible !== undefined) st.visible = a.visible;
        }
      } else {
        runtime.cine.active = false;
      }
    } else if (!cur && lastKey.current) {
      lastKey.current = '';
      runtime.cine.active = false;
    }

    // Tokoh berjalan menuju tujuan cutscene (tetap berjalan walau permainan dijeda)
    runtime.walk.forEach((w, id) => {
      const st = id === 'player' ? runtime.player : runtime.npcs.get(id);
      if (!st) return;
      const dx = w.x - st.x;
      const dz = w.z - st.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.06) {
        st.speed = 0;
        runtime.walk.delete(id);
        return;
      }
      const step = Math.min(d, w.speed * dt);
      st.x += (dx / d) * step;
      st.z += (dz / d) * step;
      st.speed = step / dt;
      st.facing = dampAngle(st.facing, headingOf(dx, dz), 9, dt);
    });

    if (runtime.cine.active) {
      const c = runtime.cine;
      const k = ease(Math.min(1, (now - c.t0) / c.dur));
      tmp.set(c.from[0] + (c.to[0] - c.from[0]) * k, c.from[1] + (c.to[1] - c.from[1]) * k, c.from[2] + (c.to[2] - c.from[2]) * k);
      tmpLook.set(
        c.look[0] + (c.lookTo[0] - c.look[0]) * k,
        c.look[1] + (c.lookTo[1] - c.look[1]) * k,
        c.look[2] + (c.lookTo[2] - c.look[2]) * k,
      );
      // Potongan kamera langsung (cut) di awal shot, lalu bergerak halus
      camera.position.copy(tmp);
      camera.lookAt(tmpLook);
    }
  });
  return null;
}


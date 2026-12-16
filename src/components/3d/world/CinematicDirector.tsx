import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import type { CutsceneStep } from '../../../data/types';
import { sceneFx } from '../../../audio/engine';
import { dampAngle, headingOf, runtime } from '../../../store/runtime';
import { getActiveRoom, useGameStore } from '../../../store/useGameStore';
import { actorOf, resolveActor, dialogShot, pickListener, sanitizeShot, separateActors, singleShot } from './framing';
import type { CameraShot } from '../../../data/types';

/** Langkah cutscene yang sedang tampil (dari urutan babak atau dialog di tengah permainan). */
function currentStep(): { key: string; step: CutsceneStep } | null {
  const s = useGameStore.getState();
  if (s.talk) {
    const step = s.talk.steps[s.talk.index];
    return step ? { key: `talk-${s.talk.index}-${s.talk.seq}-${s.roomRunId}`, step } : null;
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

/** Pembicara (ID tokoh) dari langkah dialog, untuk ekspresi wajah. */
function speakerActor(step: CutsceneStep): string | undefined {
  if (step.kind === 'monolog') return 'player';
  if (step.kind === 'line' || step.kind === 'shot') {
    if (step.kind === 'shot' && step.monolog) return 'player';
    return resolveActor(step.speaker, step.npcId) ?? step.npcId;
  }
  return undefined;
}

/** Mulai shot kamera (dengan meluncur halus bila kamera sekarang sudah dekat). */
function startShot(c: Required<CameraShot>, now: number, camPos: Vector3) {
  const wasActive = runtime.cine.active;
  const near = wasActive && Math.hypot(camPos.x - c.from[0], camPos.y - c.from[1], camPos.z - c.from[2]) < 1.4;
  runtime.cine.active = true;
  runtime.cine.from = near ? [camPos.x, camPos.y, camPos.z] : c.from;
  runtime.cine.to = c.to;
  runtime.cine.look = c.look;
  runtime.cine.lookTo = c.lookTo;
  runtime.cine.t0 = now;
  runtime.cine.dur = c.duration;
}

/**
 * Sutradara cutscene 3D: mengatur kamera sinematik (bukan pandangan atas),
 * menggerakkan tokoh (jalan, pose duduk/berdiri, gestur, ekspresi), membuka pintu/benda lewat flag,
 * memutar efek suara, dan memotret adegan (efek cekrek kamera).
 */
export function CinematicDirector() {
  const { camera, gl, scene } = useThree();
  const lastKey = useRef('');
  const snapAt = useRef(0);
  const snapCaption = useRef('');
  /** Arah hadap yang dituju tokoh selama dialog (saling berhadapan). */
  const faceTargets = useRef(new Map<string, number>());

  /** Shot dialog otomatis + atur supaya pembicara dan lawan bicaranya saling menghadap. */
  function frameDialog(who: string, keepFacing: boolean) {
    if (!actorOf(who)) return null;
    const listener = pickListener(who);
    const S = actorOf(who)!;
    const L = listener ? actorOf(listener) : undefined;
    const monolog = currentStep()?.step.kind === 'monolog' || (currentStep()?.step.kind === 'shot' && (currentStep()!.step as { monolog?: boolean }).monolog);
    if (L && !monolog && !keepFacing) {
      const free = (id: string) => runtime.pose.get(id) !== 'sit' && runtime.pose.get(id) !== 'lie';
      if (free(who)) faceTargets.current.set(who, headingOf(L.x - S.x, L.z - S.z));
      if (listener && free(listener)) faceTargets.current.set(listener, headingOf(S.x - L.x, S.z - L.z));
    }
    return monolog || !L ? singleShot(who) : dialogShot(who, listener);
  }

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const now = performance.now() / 1000;
    const cur = currentStep();

    if (cur && cur.key !== lastKey.current) {
      lastKey.current = cur.key;
      // Gestur & ekspresi berlaku per langkah
      runtime.gesture.clear();
      runtime.mood.clear();
      const who = speakerActor(cur.step);
      const mood = cur.step.kind === 'line' || cur.step.kind === 'shot' ? cur.step.mood : undefined;
      if (who && mood) runtime.mood.set(who, mood);
      faceTargets.current.clear();
      if (cur.step.kind === 'shot') {
        const c = cur.step.camera;
        for (const f of cur.step.flags ?? []) {
          if (f.on) runtime.flags.add(f.flag);
          else runtime.flags.delete(f.flag);
        }
        if (cur.step.sound) sceneFx(cur.step.sound);
        if (cur.step.snap) {
          snapAt.current = now + Math.min(1.6, (c.duration ?? 2.5) * 0.7);
          snapCaption.current = cur.step.snap.caption;
        }
        for (const a of cur.step.actions ?? []) {
          const st = a.actor === 'player' ? runtime.player : runtime.npcs.get(a.actor);
          if (!st) continue;
          if (a.teleport) {
            st.x = a.teleport[0];
            st.z = a.teleport[1];
            st.speed = 0;
            runtime.walk.delete(a.actor);
          }
          if (a.moveTo) runtime.walk.set(a.actor, { x: a.moveTo[0], z: a.moveTo[1], speed: a.speed ?? 1.9 });
          if (a.pose) runtime.pose.set(a.actor, a.pose);
          if (a.face !== undefined) st.facing = (a.face * Math.PI) / 180;
          if (a.visible !== undefined) st.visible = a.visible;
          if (a.gesture) runtime.gesture.set(a.actor, a.gesture);
          if (a.mood) runtime.mood.set(a.actor, a.mood);
        }
        // Shot berdialog tanpa tokoh berjalan → kamera ditata otomatis (tidak menembus/membelakangi tokoh)
        const walking = (cur.step.actions ?? []).some((a) => a.moveTo);
        const auto = cur.step.text && !walking && who ? frameDialog(who, !!cur.step.actions?.some((a) => a.face !== undefined)) : null;
        startShot(auto ?? sanitizeShot(c), now, camera.position);
      } else if ((cur.step.kind === 'line' || cur.step.kind === 'monolog') && who && actorOf(who)) {
        const shot = frameDialog(who, false);
        if (shot) startShot(shot, now, camera.position);
      } else if (cur.step.kind === 'latar' || cur.step.kind === 'journal') {
        runtime.cine.active = false;
      }
    } else if (!cur && lastKey.current) {
      // Lewati intro sebelum adegan bangun juga harus mengembalikan kontrol pemain.
      if (lastKey.current.startsWith('intro-')) {
        runtime.pose.delete('player');
        const room = getActiveRoom(useGameStore.getState());
        // Jika intro dilewati di tengah perjalanan, mulai misi di posisi tunggu.
        if (room?.mechanic.type === 'reach_point') {
          for (const npc of room.npcs) {
            const st = runtime.npcs.get(npc.id);
            if (!st) continue;
            runtime.walk.delete(npc.id);
            [st.x, st.z] = npc.position;
            st.speed = 0;
            st.facing = ((npc.facing ?? 0) * Math.PI) / 180;
          }
        }
      }
      lastKey.current = '';
      runtime.cine.active = false;
      faceTargets.current.clear();
      runtime.gesture.clear();
      runtime.mood.clear();
    }

    // Tokoh saling menghadap saat berdialog
    faceTargets.current.forEach((ang, id) => {
      const st = actorOf(id);
      if (st && !runtime.walk.has(id)) st.facing = dampAngle(st.facing, ang, 6, dt);
    });
    // Tokoh tidak boleh bertumpuk (selama cutscene atau saat berjalan otomatis)
    if (runtime.cine.active || runtime.walk.size > 0) separateActors(dt);

    // Tokoh berjalan menuju tujuan cutscene (tetap berjalan walau permainan dijeda)
    runtime.walk.forEach((w, id) => {
      const st = id === 'player' ? runtime.player : runtime.npcs.get(id);
      if (!st) return;
      const dx = w.x - st.x;
      const dz = w.z - st.z;
      const d = Math.hypot(dx, dz);
      if (d <= w.speed * dt) {
        st.x = w.x;
        st.z = w.z;
        st.speed = 0;
        const npc = getActiveRoom(useGameStore.getState())?.npcs.find((n) => n.id === id);
        if (npc?.facing !== undefined && npc.position[0] === w.x && npc.position[1] === w.z) {
          st.facing = (npc.facing * Math.PI) / 180;
        }
        runtime.walk.delete(id);
        return;
      }
      const step = w.speed * dt;
      st.x += (dx / d) * step;
      st.z += (dz / d) * step;
      st.speed = w.speed;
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

    // Potret adegan: render satu bingkai lalu simpan sebagai gambar (hasil foto)
    if (snapAt.current > 0 && now >= snapAt.current) {
      snapAt.current = 0;
      try {
        gl.render(scene, camera);
        const url = gl.domElement.toDataURL('image/jpeg', 0.86);
        sceneFx('shutter');
        useGameStore.getState().setPhoto({ url, caption: snapCaption.current });
      } catch {
        useGameStore.getState().setPhoto({ url: '', caption: snapCaption.current });
      }
    }
  });
  return null;
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, Mesh } from 'three';
import type { CollectDeliverConfig, RoomDef } from '../../../data/types';
import { sfx } from '../../../audio/sfx';
import { consumeAction } from '../../../store/inputState';
import { dampAngle, dist2D, headingOf, resolveCollisions, runtime } from '../../../store/runtime';
import { useGameStore } from '../../../store/useGameStore';
import { WorldLabel } from '../world/WorldLabels';
import { Matte } from '../props/Matte';
import { INTERACT_RADIUS, mechanicRunning } from './common';

interface HazardRuntime {
  x: number;
  z: number;
  vx: number;
  vz: number;
}

/**
 * Mekanik "Collect & Deliver" (dipakai di Room 2: Argument Catcher & Room 4: Persuasion/Arrival):
 * - Kumpulkan seluruh item (tergeletak di lantai atau dari NPC).
 * - Hindari hazard bergerak (mis. gelembung keraguan) jika ada.
 * - Jika ada NPC kedatangan (`arrival`), sambut NPC tersebut saat tiba.
 * - Serahkan hasil ke NPC atau titik tujuan untuk menyelesaikan ruangan.
 */
export function CollectDeliverMechanic({ config, room }: { config: CollectDeliverConfig; room: RoomDef }) {
  const [collected, setCollected] = useState<string[]>([]);
  const collectedRef = useRef<string[]>([]);
  const [arrivalStage, setArrivalStage] = useState<'none' | 'walking' | 'waiting' | 'greeted'>(
    config.arrival ? 'none' : 'greeted',
  );
  const arrivalRef = useRef<'none' | 'walking' | 'waiting' | 'greeted'>(config.arrival ? 'none' : 'greeted');
  const arrivalWalkToDeliver = useRef(false);

  const itemMeshes = useRef<Record<string, Group | null>>({});
  const deliverRing = useRef<Mesh>(null);
  const hazardRefs = useRef<(Group | null)[]>([]);

  // Inisialisasi posisi dan arah hazard (gelembung keraguan) di ref agar mutasi per-frame bersih
  const hazardsRef = useRef<HazardRuntime[]>([]);
  useEffect(() => {
    if (!config.hazards) {
      hazardsRef.current = [];
      return;
    }
    const [w, d] = room.size;
    const list: HazardRuntime[] = [];
    for (let i = 0; i < config.hazards.count; i++) {
      const angle = (i / config.hazards.count) * Math.PI * 2 + 0.6;
      const rx = Math.cos(angle) * (w * 0.28);
      const rz = Math.sin(angle) * (d * 0.22) - 0.5;
      const dir = angle + Math.PI * 0.65;
      list.push({
        x: rx,
        z: rz,
        vx: Math.cos(dir) * config.hazards.speed,
        vz: Math.sin(dir) * config.hazards.speed,
      });
    }
    hazardsRef.current = list;
  }, [config.hazards, room.size]);

  const npcNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const n of room.npcs) map.set(n.id, n.name);
    return map;
  }, [room.npcs]);

  const totalSteps = config.items.length + (config.arrival ? 1 : 0) + 1;

  const syncHud = (nextCollected: string[], nextArrival: typeof arrivalRef.current) => {
    const store = useGameStore.getState();
    const labels = nextCollected.map((id) => {
      const it = config.items.find((x) => x.id === id);
      return { id, label: it?.label ?? id, icon: it?.icon ?? '📜' };
    });
    if (config.arrival && nextArrival === 'greeted') {
      const arrivalName = npcNameById.get(config.arrival.npcId) ?? 'Utusan';
      labels.push({ id: 'jaminan', label: `Jaminan ${arrivalName}`, icon: '🤝' });
    }
    store.setCarrying(labels);
    const doneSteps = nextCollected.length + (config.arrival && nextArrival === 'greeted' ? 1 : 0);
    store.setProgress(doneSteps / totalSteps, `${doneSteps}/${totalSteps}`);
  };

  useEffect(() => {
    const store = useGameStore.getState();
    store.setProgress(0, `0/${totalSteps}`);
  }, [totalSteps]);

  const deliverPosition = (): [number, number] => {
    if (config.deliverTo.kind === 'point') return config.deliverTo.position;
    const npc = runtime.npcs.get(config.deliverTo.npcId);
    return npc ? [npc.x, npc.z] : [0, 0];
  };

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const store = useGameStore.getState();
    const t = runtime.time;

    // Animasi item di lantai
    for (const item of config.items) {
      if (item.source.kind !== 'floor') continue;
      const g = itemMeshes.current[item.id];
      if (!g) continue;
      g.position.y = 0.55 + Math.sin(t * 2.8 + item.source.position[0]) * 0.1;
      g.rotation.y = t * 1.4;
    }

    if (deliverRing.current) {
      const s = 1 + Math.sin(t * 3.5) * 0.07;
      deliverRing.current.scale.set(s, s, s);
    }

    if (!mechanicRunning()) return;

    const p = runtime.player;
    const actionPressed = consumeAction();

    // 1) Gerak & tumbukan hazard (gelembung keraguan)
    if (config.hazards) {
      const [minX, maxX, minZ, maxZ] = runtime.bounds;
      const hr = config.hazards.radius;
      hazardsRef.current.forEach((h, i) => {
        h.x += h.vx * dt;
        h.z += h.vz * dt;
        if (h.x < minX + hr + 0.3 || h.x > maxX - hr - 0.3) {
          h.vx = -h.vx;
          h.x = Math.max(minX + hr + 0.3, Math.min(maxX - hr - 0.3, h.x));
        }
        if (h.z < minZ + hr + 0.3 || h.z > maxZ - hr - 0.3) {
          h.vz = -h.vz;
          h.z = Math.max(minZ + hr + 0.3, Math.min(maxZ - hr - 0.3, h.z));
        }
        const g = hazardRefs.current[i];
        if (g) {
          g.position.set(h.x, 0.72 + Math.sin(t * 3.2 + i) * 0.12, h.z);
          g.rotation.y = t * 0.9 + i;
        }
        // Deteksi tabrakan dengan pemain
        if (t >= runtime.invulnerableUntil && dist2D(runtime.player.x, runtime.player.z, h.x, h.z) < hr + 0.35) {
          sfx.bump();
          runtime.invulnerableUntil = t + 1.4;
          const dx = runtime.player.x - h.x;
          const dz = runtime.player.z - h.z;
          const len = Math.hypot(dx, dz) || 1;
          const [kx, kz] = resolveCollisions(runtime.player.x + (dx / len) * 1.2, runtime.player.z + (dz / len) * 1.2, 0.32);
          runtime.player.x = kx;
          runtime.player.z = kz;
          // Jika membawa argumen dari lantai, 1 argumen terjatuh kembali ke tempatnya
          const floorHeld = [...collectedRef.current]
            .reverse()
            .find((id) => config.items.find((it) => it.id === id)?.source.kind === 'floor');
          if (floorHeld) {
            const next = collectedRef.current.filter((id) => id !== floorHeld);
            collectedRef.current = next;
            setCollected(next);
            syncHud(next, arrivalRef.current);
            store.addMistake();
            store.showToast(`Terkena ${config.hazards!.label.toLowerCase()}! Satu poin terjatuh.`, 'danger');
          } else {
            store.showToast(`Hindari ${config.hazards!.label.toLowerCase()}!`, 'danger');
          }
        }
      });
    }

    // 2) Animasikan NPC kedatangan (Room 4: Achmad Soebardjo)
    if (config.arrival) {
      const npc = runtime.npcs.get(config.arrival.npcId);
      if (npc && arrivalRef.current === 'walking') {
        const [tx, tz] = config.arrival.to;
        const dx = tx - npc.x;
        const dz = tz - npc.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.12) {
          npc.x = tx;
          npc.z = tz;
          npc.speed = 0;
          arrivalRef.current = 'waiting';
          setArrivalStage('waiting');
        } else {
          const step = Math.min(d, 2.6 * dt);
          npc.x += (dx / d) * step;
          npc.z += (dz / d) * step;
          npc.speed = step / dt;
          npc.facing = dampAngle(npc.facing, headingOf(dx, dz), 8, dt);
        }
      } else if (npc && arrivalWalkToDeliver.current) {
        const [dx0, dz0] = deliverPosition();
        const tx = dx0 + 1.25;
        const tz = dz0 + 0.5;
        const dx = tx - npc.x;
        const dz = tz - npc.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.15) {
          npc.speed = 0;
          arrivalWalkToDeliver.current = false;
        } else {
          const step = Math.min(d, 2.5 * dt);
          npc.x += (dx / d) * step;
          npc.z += (dz / d) * step;
          npc.speed = step / dt;
          npc.facing = dampAngle(npc.facing, headingOf(dx, dz), 8, dt);
        }
      }
    }

    // 3) Kumpulkan item yang tersisa
    const remaining = config.items.filter((it) => !collectedRef.current.includes(it.id));
    if (remaining.length > 0) {
      const targetIds: string[] = [];
      let prompt: string | null = null;

      for (const item of remaining) {
        if (item.source.kind === 'floor') {
          const [ix, iz] = item.source.position;
          const d = dist2D(p.x, p.z, ix, iz);
          if (d < 0.95 || (d < INTERACT_RADIUS && actionPressed)) {
            const next = [...collectedRef.current, item.id];
            collectedRef.current = next;
            setCollected(next);
            sfx.pickup();
            announcePickup(item);
            syncHud(next, arrivalRef.current);
            if (next.length === config.items.length && config.arrival) {
              triggerArrival();
            }
            return;
          }
          if (d < INTERACT_RADIUS) prompt = `[E] Ambil ${item.label}`;
        } else {
          targetIds.push(item.source.npcId);
          const npc = runtime.npcs.get(item.source.npcId);
          if (npc) {
            const d = dist2D(p.x, p.z, npc.x, npc.z);
            if (d < INTERACT_RADIUS) {
              prompt = `[E] Ambil ${item.label}`;
              if (actionPressed) {
                const next = [...collectedRef.current, item.id];
                collectedRef.current = next;
                setCollected(next);
                sfx.pickup();
                announcePickup(item);
                syncHud(next, arrivalRef.current);
                if (next.length === config.items.length && config.arrival) {
                  triggerArrival();
                }
                return;
              }
            }
          }
        }
      }

      store.setActiveTargets(targetIds);
      store.setInteractPrompt(prompt);
      return;
    }

    // 4) Menyambut NPC kedatangan (jika ada)
    if (config.arrival && arrivalRef.current !== 'greeted') {
      if (arrivalRef.current === 'walking') {
        store.setActiveTargets([]);
        store.setInteractPrompt(null);
        return;
      }
      store.setActiveTargets([config.arrival.npcId]);
      const npc = runtime.npcs.get(config.arrival.npcId);
      const name = npcNameById.get(config.arrival.npcId) ?? 'Utusan';
      if (npc && dist2D(p.x, p.z, npc.x, npc.z) < INTERACT_RADIUS + 0.2) {
        store.setInteractPrompt(`[E] Sambut ${name}`);
        if (actionPressed) {
          arrivalRef.current = 'greeted';
          setArrivalStage('greeted');
          arrivalWalkToDeliver.current = true;
          sfx.pickup();
          store.showToast(`${name} menyepakati jaminan Proklamasi!`, 'success');
          syncHud(collectedRef.current, 'greeted');
        }
      } else {
        store.setInteractPrompt(null);
      }
      return;
    }

    // 5) Penyerahan ke tujuan akhir
    const [dx, dz] = deliverPosition();
    const d = dist2D(p.x, p.z, dx, dz);
    if (config.deliverTo.kind === 'npc') {
      store.setActiveTargets([config.deliverTo.npcId]);
      const name = npcNameById.get(config.deliverTo.npcId) ?? 'Tokoh';
      store.setInteractPrompt(d < INTERACT_RADIUS + 0.3 ? `[E] Serahkan ke ${name}` : null);
    } else {
      store.setActiveTargets([]);
      store.setInteractPrompt(d < INTERACT_RADIUS + 0.3 ? `[E] ${config.deliverTo.label}` : null);
    }

    if (d < INTERACT_RADIUS + 0.3 && actionPressed) {
      sfx.deliver();
      store.setInteractPrompt(null);
      store.clearRoom();
    }
  });

  /** Tampilkan dialog/close-up item bila ada; kalau tidak, cukup pesan singkat. */
  function announcePickup(item: CollectDeliverConfig['items'][number]) {
    const store = useGameStore.getState();
    if (item.dialog?.length || item.closeup) store.openTalk(item.dialog ?? [], item.closeup);
    else store.showToast(item.note ?? `Diperoleh: ${item.label}`, 'success');
  }

  function triggerArrival() {
    if (!config.arrival) return;
    const npc = runtime.npcs.get(config.arrival.npcId);
    if (npc) {
      npc.x = config.arrival.from[0];
      npc.z = config.arrival.from[1];
      npc.visible = true;
    }
    arrivalRef.current = 'walking';
    setArrivalStage('walking');
    useGameStore.getState().showToast(config.arrival.message, 'info');
  }

  const readyToDeliver =
    collected.length === config.items.length && (!config.arrival || arrivalStage === 'greeted');

  return (
    <group>
      {/* Item di lantai (gulungan argumen / berkas) */}
      {config.items.map((item) => {
        if (item.source.kind !== 'floor' || collected.includes(item.id)) return null;
        const [x, z] = item.source.position;
        return (
          <group key={item.id} position={[x, 0, z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
              <ringGeometry args={[0.42, 0.54, 24]} />
              <meshBasicMaterial color="#B88A44" transparent opacity={0.85} />
            </mesh>
            <group
              ref={(g) => {
                itemMeshes.current[item.id] = g;
              }}
              position={[0, 0.55, 0]}
            >
              {/* Gulungan kertas arsip + pita marun */}
              <mesh rotation={[0.35, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.1, 0.1, 0.42, 8]} />
                <Matte color="#FAF6EE" roughness={0.85} />
              </mesh>
              <mesh rotation={[0.35, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.112, 0.112, 0.08, 8]} />
                <Matte color="#8B2626" roughness={0.8} />
              </mesh>
            </group>
            <WorldLabel position={[0, 1.15, 0]} center>
              <div className="whitespace-nowrap rounded border border-brass bg-paper/95 px-2 py-0.5 font-ui text-[10px] font-semibold text-ink shadow-sm">
                {item.label}
              </div>
            </WorldLabel>
          </group>
        );
      })}

      {/* Gelembung keraguan (hazard) */}
      {config.hazards &&
        Array.from({ length: config.hazards.count }, (_, i) => (
          <group
            key={`hz-${i}`}
            ref={(g) => {
              hazardRefs.current[i] = g;
            }}
          >
            <mesh castShadow>
              <icosahedronGeometry args={[config.hazards!.radius * 0.72, 1]} />
              <Matte color="#A82424" roughness={0.85} metalness={0.05} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.68, 0]}>
              <ringGeometry args={[config.hazards!.radius * 0.75, config.hazards!.radius, 20]} />
              <meshBasicMaterial color="#A82424" transparent opacity={0.35} />
            </mesh>
            <WorldLabel position={[0, 0.65, 0]} center>
              <div className="whitespace-nowrap rounded bg-danger/90 px-1.5 py-0.5 font-ui text-[9px] font-semibold text-paper">
                {config.hazards!.label}
              </div>
            </WorldLabel>
          </group>
        ))}

      {/* Titik penyerahan di ruangan (jika deliverTo.kind === 'point') */}
      {config.deliverTo.kind === 'point' && readyToDeliver && (
        <group position={[config.deliverTo.position[0], 0, config.deliverTo.position[1]]}>
          <mesh ref={deliverRing} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
            <ringGeometry args={[0.9, 1.08, 32]} />
            <meshBasicMaterial color="#2E6F40" transparent opacity={0.85} />
          </mesh>
          <WorldLabel position={[0, 1.5, 0]} center>
            <div className="whitespace-nowrap rounded border border-success bg-success px-2.5 py-0.5 font-ui text-[11px] font-semibold text-paper shadow">
              {config.deliverTo.label}
            </div>
          </WorldLabel>
        </group>
      )}
    </group>
  );
}

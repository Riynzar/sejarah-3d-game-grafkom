import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { PuzzleAssembleConfig, RoomDef } from '../../../data/types';
import { sfx } from '../../../audio/sfx';
import { consumeAction } from '../../../store/inputState';
import { dist2D, runtime } from '../../../store/runtime';
import { useGameStore } from '../../../store/useGameStore';
import { INTERACT_RADIUS, mechanicRunning } from './common';

/**
 * Mekanik "Drafting Puzzle" (Room 5: Rumah Laksamana Tadashi Maeda):
 * 1. Ambil 3 potongan rumusan kalimat dari Soekarno, Hatta, dan Soebardjo.
 * 2. Bawa ke meja mesin tik tempat Sayuti Melik berada untuk menyusun urutan naskah Proklamasi.
 */
export function PuzzleAssembleMechanic({ config, room }: { config: PuzzleAssembleConfig; room: RoomDef }) {
  const collected = useRef<string[]>([]);
  const solvedToken = useGameStore((s) => s.puzzle.solvedToken);

  const npcName = useMemo(() => {
    const map = new Map<string, string>();
    for (const n of room.npcs) map.set(n.id, n.name);
    return map;
  }, [room.npcs]);

  useEffect(() => {
    useGameStore.getState().setProgress(0, `0/${config.pieces.length}`);
  }, [config.pieces.length]);

  useEffect(() => {
    if (solvedToken > 0) {
      useGameStore.getState().clearRoom();
    }
  }, [solvedToken]);

  useFrame(() => {
    if (!mechanicRunning()) return;
    const store = useGameStore.getState();
    const p = runtime.player;
    const actionPressed = consumeAction();

    const remaining = config.pieces.filter((pc) => !collected.current.includes(pc.id));

    if (remaining.length > 0) {
      store.setActiveTargets(remaining.map((pc) => pc.fromNpcId));
      let prompt: string | null = null;
      for (const pc of remaining) {
        const npc = runtime.npcs.get(pc.fromNpcId);
        if (!npc) continue;
        if (dist2D(p.x, p.z, npc.x, npc.z) < INTERACT_RADIUS + 0.1) {
          const name = npcName.get(pc.fromNpcId) ?? 'Perumus';
          prompt = `[E] Ambil dari ${name}`;
          if (actionPressed) {
            collected.current = [...collected.current, pc.id];
            sfx.pickup();
            const carried = collected.current.map((id) => {
              const found = config.pieces.find((x) => x.id === id);
              return { id, label: `Konsep ${found ? npcName.get(found.fromNpcId) ?? '' : id}`, icon: '📜' };
            });
            store.setCarrying(carried);
            store.setProgress(
              collected.current.length / (config.pieces.length + 1),
              `${collected.current.length}/${config.pieces.length}`,
            );
            store.showToast(`Rumusan ${name} diambil!`, 'success');
            store.setInteractPrompt(null);
            return;
          }
        }
      }
      store.setInteractPrompt(prompt);
      return;
    }

    // Semua rumusan terkumpul — dekati Sayuti Melik di meja mesin tik
    store.setActiveTargets([config.assembleNpcId]);
    const typist = runtime.npcs.get(config.assembleNpcId);
    const typistName = npcName.get(config.assembleNpcId) ?? 'Sayuti Melik';
    if (typist && dist2D(p.x, p.z, typist.x, typist.z) < INTERACT_RADIUS + 0.3) {
      store.setInteractPrompt(`[E] Ketik bersama ${typistName}`);
      if (actionPressed) {
        sfx.tick();
        store.openPuzzle();
      }
    } else {
      store.setInteractPrompt(null);
    }
  });

  return null;
}

import type { RoomDef } from '../../../data/types';
import { CollectDeliverMechanic } from './CollectDeliverMechanic';
import { PuzzleAssembleMechanic } from './PuzzleAssembleMechanic';
import { RhythmActionMechanic } from './RhythmActionMechanic';
import { StealthEscortMechanic } from './StealthEscortMechanic';
import { StealthTuneMechanic } from './StealthTuneMechanic';
import { CutsceneOnlyMechanic, ExploreMechanic, ModalTriggerMechanic, ReachPointMechanic } from './ModalTriggerMechanic';

/**
 * Menghubungkan konfigurasi mekanik di data peristiwa ke modul 3D-nya.
 * Menambah mekanik baru: buat komponen di folder ini, tambahkan tipe di data/types.ts, lalu daftarkan di sini.
 */
export function MechanicRouter({ room }: { room: RoomDef }) {
  const m = room.mechanic;
  switch (m.type) {
    case 'stealth_tune':
      return <StealthTuneMechanic config={m} />;
    case 'collect_deliver':
      return <CollectDeliverMechanic config={m} room={room} />;
    case 'stealth_escort':
      return <StealthEscortMechanic config={m} room={room} />;
    case 'puzzle_assemble':
      return <PuzzleAssembleMechanic config={m} room={room} />;
    case 'rhythm_action':
      return <RhythmActionMechanic config={m} />;
    case 'dialogue_choice':
      return <ModalTriggerMechanic target={m.target} room={room} prompt="Mulai bicara" />;
    case 'switchboard':
      return <ModalTriggerMechanic target={m.target} room={room} prompt="Buka papan telepon" />;
    case 'typing_spam':
      return <ModalTriggerMechanic target={m.target} room={room} prompt="Mulai mengetik" />;
    case 'cutscene_only':
      return <CutsceneOnlyMechanic />;
    case 'explore':
      return <ExploreMechanic config={m} />;
    case 'reach_point':
      return <ReachPointMechanic config={m} />;
    case 'drive':
      return null; // dirender langsung oleh RoomArena (dunia jalan sendiri)
  }
}

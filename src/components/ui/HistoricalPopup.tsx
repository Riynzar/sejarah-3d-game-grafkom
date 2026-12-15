import { useEffect, useState } from 'react';
import { ArrowRight, Loader2, MapPin } from 'lucide-react';
import { ArchiveIcon } from './ArchiveIcons';
import { GameDialog } from './GameDialog';
import { Stars } from './Stars';
import { useGLTF } from '@react-three/drei';
import type { HistoricalEvent, RoomDef } from '../../data/types';
import { withCharacterModel } from '../../data/characterModels';
import { getActiveEvent, getActiveRoom, useGameStore } from '../../store/useGameStore';

/** Lama layar "memuat" sebelum tombol stage berikutnya muncul (ms). */
const LOADING_MS = 4500;

/** Muat lebih dulu model tokoh di babak berikutnya selama pemain membaca arsip. */
function preloadRoom(room: RoomDef | undefined) {
  if (!room) return;
  const urls = new Set<string>();
  if (room.playerLook.model) urls.add(room.playerLook.model);
  for (const n of room.npcs) {
    const m = withCharacterModel(n.id, n.look).model;
    if (m) urls.add(m);
  }
  urls.forEach((u) => useGLTF.preload(u));
}

/** Isi yang sama di arsip, jurnal, dan rangkuman akhir. */
export function Reading({ room }: { room: RoomDef }) {
  const { body, source } = room.historicalReading;
  return (
    <>
      <div className="reading">
        {body.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
      </div>
      <aside className="sources">
        <h4 className="font-bold text-forest">Sumber</h4>
        {source.map((reference, i) => <p key={i}>{reference}</p>)}
      </aside>
    </>
  );
}

function ArchiveFooter({ event, index, auto, cleared }: {
  event: HistoricalEvent;
  index: number;
  auto: boolean;
  cleared: boolean;
}) {
  const close = useGameStore((s) => s.closeReading);
  const nextRoom = useGameStore((s) => s.nextRoom);
  const replay = useGameStore((s) => s.replay);
  const next = replay ? undefined : event.rooms[index + 1];
  const [ready, setReady] = useState(!auto || replay);

  useEffect(() => {
    if (!auto || replay) return;
    preloadRoom(next);
    const id = setTimeout(() => setReady(true), LOADING_MS);
    return () => clearTimeout(id);
  }, [auto, next, replay]);

  return (
    <footer className="dialog-footer flex flex-wrap items-center justify-end gap-3">
      {auto && !replay && (
        <div className="min-w-[9rem] flex-1 text-sm text-sepia">
          <p className="flex items-center gap-2">
            <MapPin size={16} className="shrink-0 text-maroon" />
            {next ? `Berikutnya · ${next.babak} · ${next.title}` : 'Kisah hampir selesai…'}
          </p>
          {!ready && (
            <div className="mt-2 h-1 overflow-hidden rounded bg-cream" aria-hidden="true">
              <div className="h-full origin-left bg-forest" style={{ animation: `archive-loading ${LOADING_MS}ms linear both` }} />
            </div>
          )}
        </div>
      )}
      <button disabled={!ready} onClick={cleared ? nextRoom : close} className="btn-primary">
        {!ready ? <><Loader2 size={17} className="animate-spin" /> Memuat…</> :
          <>{!cleared ? 'Kembali bermain' : replay ? 'Ke lobi' : next ? 'Lanjut' : 'Selesai'} <ArrowRight size={18} /></>}
      </button>
    </footer>
  );
}

export function HistoricalPopup() {
  const open = useGameStore((s) => s.readingOpen);
  const close = useGameStore((s) => s.closeReading);
  const cleared = useGameStore((s) => s.roomPhase === 'cleared');
  const index = useGameStore((s) => s.roomIndex);
  const event = useGameStore(getActiveEvent);
  const room = useGameStore(getActiveRoom);
  const auto = useGameStore((s) => s.readingAuto) && cleared;
  const score = useGameStore((s) => s.scores[index]);

  if (!open || !room || !event) return null;
  return (
    <GameDialog key={room.id} title="arsip sejarah" onClose={auto ? undefined : close} className="max-w-2xl">
      <header className={`dialog-header flex flex-wrap items-center justify-between gap-2 ${auto ? 'pr-5' : ''}`}>
        <div className="eyebrow flex items-center gap-2">
          <ArchiveIcon /> {auto ? `${room.babak} selesai` : `Arsip ${index + 1} dari ${event.rooms.length}`}
        </div>
        {cleared && score && room.mechanic.type !== 'cutscene_only' && <Stars score={score} room={room} />}
      </header>
      <article className="dialog-body">
        <p className="text-sepia">{room.dateLabel}</p>
        <h2 className="page-title mb-4">{room.historicalReading.title}</h2>
        <Reading room={room} />
      </article>
      <ArchiveFooter event={event} index={index} auto={auto} cleared={cleared} />
    </GameDialog>
  );
}

import { ChevronDown } from 'lucide-react';
import { JournalIcon } from '../ArchiveIcons';
import { fmtName, getActiveEvent, useGameStore } from '../../../store/useGameStore';
import { GameDialog } from '../GameDialog';
import { Reading } from '../HistoricalPopup';
import { Stars } from '../Stars';
import { PlaceCardView } from './PlaceCardView';

export function JournalModal() {
  const open = useGameStore((s) => s.journalOpen);
  const close = useGameStore((s) => s.closeJournal);
  const event = useGameStore(getActiveEvent);
  const roomIndex = useGameStore((s) => s.roomIndex);
  const scores = useGameStore((s) => s.scores);
  const name = useGameStore((s) => s.playerName);
  if (!open || !event) return null;
  const room = event.rooms[roomIndex];
  const visited = event.rooms.slice(0, roomIndex + 1).filter((r) => r.place).reverse();

  return (
    <GameDialog title="jurnal" onClose={close} className="max-w-2xl">
      <header className="dialog-header">
        <h2 className="page-title flex items-center gap-2"><JournalIcon /> Jurnal {name}</h2>
      </header>
      <div className="dialog-body">
        <p className="eyebrow">{room.dateLabel} · {room.babak}</p>
        <h3 className="font-display text-2xl font-bold">{room.title}</h3>
        <p className="mt-1 text-base">{fmtName(room.objective, name)}</p>
        {!room.playerIsRaka && <p className="mt-1 text-sepia">Kamu berperan sebagai {room.playerName}.</p>}
        <h3 className="mt-6 border-b border-sepialine pb-2 font-bold text-forest">Tempat yang dikunjungi ({visited.length})</h3>
        {visited.map((r, i) => {
          const score = scores[event.rooms.indexOf(r)];
          return (
            <details key={r.id} open={i === 0} className="journal-entry">
              <summary>
                <span className="grow">{r.babak} · {r.title}</span>
                {score && r.mechanic.type !== 'cutscene_only' && <Stars score={score} room={r} />}
                <ChevronDown size={19} className="shrink-0" />
              </summary>
              {r.place && <PlaceCardView place={r.place} compact />}
              <h3 className="mb-3 font-display text-2xl font-bold text-forest">{r.historicalReading.title}</h3>
              <Reading room={r} />
            </details>
          );
        })}
      </div>
    </GameDialog>
  );
}

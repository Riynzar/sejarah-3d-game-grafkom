import { BookOpen, Star, X } from 'lucide-react';
import { fmtName, getActiveEvent, starsOf, useGameStore } from '../../../store/useGameStore';
import { PlaceCardView } from './PlaceCardView';

/**
 * Jurnal Raka: catatan perjalanan pemain. Berisi misi saat ini dan galeri kartu tempat
 * yang sudah dikunjungi, lengkap dengan bintang per babak.
 */
export function JournalModal() {
  const open = useGameStore((s) => s.journalOpen);
  const close = useGameStore((s) => s.closeJournal);
  const event = useGameStore(getActiveEvent);
  const roomIndex = useGameStore((s) => s.roomIndex);
  const scores = useGameStore((s) => s.scores);
  const name = useGameStore((s) => s.playerName);
  if (!open || !event) return null;
  const room = event.rooms[roomIndex];
  const visited = event.rooms.slice(0, roomIndex + 1).filter((r) => r.place);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/60 p-3 backdrop-blur-[2px] animate-fadeIn sm:p-4">
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-r-3xl border-l-[14px] border-maroon bg-paper shadow-2xl animate-riseIn">
        <header className="shrink-0 border-b border-sepialine px-5 pb-3 pt-4 pr-14 sm:px-7">
          <button type="button" onClick={close} aria-label="Tutup jurnal" className="btn-round absolute right-3 top-3 h-9 w-9">
            <X className="h-4 w-4" />
          </button>
          <div className="eyebrow flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" /> Jurnal {name}
          </div>
          <h2 className="mt-0.5 font-display text-2xl font-bold text-ink">{room?.dateLabel}</h2>
          {room && (
            <p className="mt-1 font-reading text-sm text-sepia">
              {room.babak} · {room.title} — <i>{fmtName(room.objective, name)}</i>
            </p>
          )}
        </header>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-7">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-sepia">
            Tempat yang sudah kamu datangi ({visited.length})
          </div>
          {visited
            .slice()
            .reverse()
            .map((r) => {
              const idx = event.rooms.indexOf(r);
              const stars = starsOf(scores[idx]);
              return (
                <div key={r.id}>
                  <div className="mb-1 flex items-center justify-between text-xs font-extrabold text-ink">
                    <span>
                      {r.babak} · {r.title}
                    </span>
                    {scores[idx] && (
                      <span className="flex items-center gap-0.5 text-brass">
                        {[0, 1, 2].map((i) => (
                          <Star key={i} className={`h-3.5 w-3.5 ${i < stars ? 'fill-current' : 'opacity-30'}`} />
                        ))}
                      </span>
                    )}
                  </div>
                  {r.place && <PlaceCardView place={r.place} compact />}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}

import { ArrowRight, BookMarked, X } from 'lucide-react';
import { getActiveEvent, getActiveRoom, useGameStore } from '../../store/useGameStore';

/**
 * KARTU ARSIP BACAAN SEJARAH ASLI.
 * Satu-satunya tempat yang memuat paragraf narasi sejarah objektif beserta sumber pustakanya.
 * Area bacaan dapat di-scroll dan tombol `Lanjut` selalu terlihat di bagian bawah.
 */
export function HistoricalPopup() {
  const open = useGameStore((s) => s.readingOpen);
  const closeReading = useGameStore((s) => s.closeReading);
  const nextRoom = useGameStore((s) => s.nextRoom);
  const roomPhase = useGameStore((s) => s.roomPhase);
  const roomIndex = useGameStore((s) => s.roomIndex);
  const event = useGameStore(getActiveEvent);
  const room = useGameStore(getActiveRoom);

  if (!open || !room || !event) return null;

  const isLastRoom = roomIndex >= event.rooms.length - 1;
  const cleared = roomPhase === 'cleared';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-[2px] animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="arsip-judul"
    >
      <article className="archive-sheet relative flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden animate-riseIn">
        {/* Tajuk Kartu Arsip (tetap) */}
        <header className="shrink-0 border-b border-sepialine px-6 pb-3.5 pt-5 pr-14 sm:px-8 sm:pt-6">
          <button
            type="button"
            onClick={closeReading}
            aria-label="Tutup kartu arsip"
            className="btn-round absolute right-3.5 top-3.5 h-9 w-9"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="eyebrow flex items-center gap-1.5">
            <BookMarked className="h-3.5 w-3.5" />
            <span>
              Arsip {roomIndex + 1}/{event.rooms.length} • {room.dateLabel}
            </span>
          </div>
          <h2 id="arsip-judul" className="mt-1 font-display text-2xl font-bold leading-snug text-ink">
            {room.historicalReading.title}
          </h2>
        </header>

        {/* Isi Bacaan + Sumber (scrollable bila layar pendek) */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4 sm:px-8 sm:py-5">
          <div className="space-y-3 font-reading text-[15px] leading-[1.78] text-ink">
            {room.historicalReading.body.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          <aside className="mt-5 rounded-xl border border-sepialine bg-cream px-4 py-2.5">
            <div className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-sepia">Sumber</div>
            <ul className="mt-1 space-y-0.5 font-reading text-xs italic leading-relaxed text-ink">
              {room.historicalReading.source.map((src, i) => (
                <li key={i}>{src}</li>
              ))}
            </ul>
          </aside>
        </div>

        {/* Footer tombol Lanjut selalu terlihat */}
        <footer className="shrink-0 border-t border-sepialine bg-cream/60 px-6 py-3.5 sm:px-8">
          <button
            type="button"
            onClick={cleared ? nextRoom : closeReading}
            className="btn-chunky w-full py-3 text-sm"
          >
            <span>{cleared ? (isLastRoom ? 'Selesai' : 'Lanjut') : 'Lanjut'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </footer>
      </article>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { ArrowRight, BookMarked, Loader2, MapPin, X } from 'lucide-react';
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

/**
 * Layar arsip di akhir babak, bergaya layar loading game:
 * bacaan sejarah tampil penuh, bilah memuat berjalan beberapa detik,
 * lalu tombol ke babak berikutnya muncul. Pemain bebas membaca dulu.
 */
function ArchiveLoadingScreen({ event, room, index }: { event: HistoricalEvent; room: RoomDef; index: number }) {
  const nextRoom = useGameStore((s) => s.nextRoom);
  const next = event.rooms[index + 1];
  const [ready, setReady] = useState(false);

  useEffect(() => {
    preloadRoom(next);
    const id = setTimeout(() => setReady(true), LOADING_MS);
    return () => clearTimeout(id);
  }, [next]);

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-[#241a12] text-paper animate-fadeIn" role="dialog" aria-modal="true">
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{ background: 'radial-gradient(circle at 70% 20%, #b88a44 0%, transparent 45%), radial-gradient(circle at 10% 90%, #8b2626 0%, transparent 40%)' }}
      />
      <div className="relative mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col px-6 pb-4 pt-8 sm:px-10 sm:pt-12">
        <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-brass">
          <BookMarked className="h-3.5 w-3.5" /> Arsip · {room.babak ?? `Babak ${index + 1}`} · {room.dateLabel}
        </div>
        <h2 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">{room.historicalReading.title}</h2>
        <div className="mt-5 min-h-0 flex-1 overflow-y-auto pr-2">
          <div className="space-y-4 font-reading text-base leading-[1.85] text-paper/90 sm:text-[17px]">
            {room.historicalReading.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <div className="mt-6 border-t border-paper/15 pt-3 font-reading text-xs italic leading-relaxed text-paper/60">
            <div className="mb-1 not-italic font-ui text-[10px] font-extrabold uppercase tracking-[0.16em] text-paper/50">Sumber</div>
            {room.historicalReading.source.map((s, i) => (
              <div key={i}>{s}</div>
            ))}
          </div>
        </div>
      </div>

      <footer className="relative shrink-0 border-t border-paper/10 bg-black/30 px-6 py-4 sm:px-10">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-paper/70">
              {next ? (
                <>
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    Berikutnya: {next.babak} · {next.title}
                  </span>
                </>
              ) : (
                <span>Kisah hampir selesai…</span>
              )}
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper/15">
              <div className="h-full rounded-full bg-brass" style={{ width: ready ? '100%' : '0%', transition: `width ${LOADING_MS}ms linear` }} ref={(el) => {
                // mulai animasi lebar setelah elemen terpasang
                if (el && !ready) requestAnimationFrame(() => (el.style.width = '100%'));
              }} />
            </div>
          </div>
          {ready ? (
            <button type="button" onClick={nextRoom} className="btn-chunky shrink-0 px-6 py-3 text-sm animate-riseIn">
              {next ? `Lanjut ke ${next.babak}` : 'Selesai'} <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <div className="flex shrink-0 items-center gap-2 px-2 py-3 text-xs font-bold text-paper/60">
              <Loader2 className="h-4 w-4 animate-spin" /> Memuat…
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}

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

  const auto = useGameStore((s) => s.readingAuto);
  if (!open || !room || !event) return null;
  if (auto && roomPhase === 'cleared') return <ArchiveLoadingScreen key={room.id} event={event} room={room} index={roomIndex} />;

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

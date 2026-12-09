import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, HelpCircle, Play, RotateCcw, ScrollText, Volume2, VolumeX } from 'lucide-react';
import { EVENTS_REGISTRY } from '../../data/eventsRegistry';
import { useGameStore } from '../../store/useGameStore';
import { LobbyDiorama } from '../3d/world/LobbyDiorama';

/**
 * Full-Screen Game Lobby (NO SCROLL, MINIM TEKS).
 * - Background: Kanvas 3D Live Diorama karakter utama chibi + panggung mini peristiwa.
 * - Top Bar: Badge judul singkat + tombol ikon Kontrol (?) & Audio.
 * - Bottom Center: Stage Selector ringkas (< Nama | Tahun | Stage >) + tombol chunky MULAI MAIN.
 */
export function HomeHub() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const openGlobalControls = useGameStore((s) => s.openGlobalControls);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const clearedRooms = useGameStore((s) => s.clearedRooms);
  const setPlayerName = useGameStore((s) => s.setPlayerName);
  const startEvent = useGameStore((s) => s.startEvent);
  const save = useGameStore((s) => s.save);
  const resumeGame = useGameStore((s) => s.resumeGame);
  const newGame = useGameStore((s) => s.newGame);
  const [confirmNew, setConfirmNew] = useState(false);

  const totalEvents = EVENTS_REGISTRY.length;
  const activeEvent = EVENTS_REGISTRY[selectedIndex % totalEvents];
  if (!activeEvent) return null;

  const clearedCount = clearedRooms[activeEvent.slug]?.length ?? 0;
  const totalStages = activeEvent.rooms.length;
  const hasMultiple = totalEvents > 1;
  const resumable = save && save.slug === activeEvent.slug && save.roomIndex < totalStages ? save : null;

  const cycleEvent = (delta: number) => {
    setSelectedIndex((prev) => (prev + delta + totalEvents) % totalEvents);
    setConfirmNew(false);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-parchment select-none">
      {/* Background 3D Live Diorama penuh */}
      <div className="absolute inset-0">
        <LobbyDiorama event={activeEvent} />
      </div>

      {/* Vignette hangat halus di bawah agar kontrol lobby terbaca tajam */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56"
        style={{
          background: 'linear-gradient(to top, rgba(244,239,230,0.92) 0%, rgba(244,239,230,0.45) 55%, rgba(244,239,230,0) 100%)',
        }}
      />

      {/* Overlay UI Lobby */}
      <div className="pointer-events-none relative z-10 flex h-full w-full flex-col justify-between p-4 sm:p-6">
        {/* Top Bar Ringkas */}
        <header className="flex items-center justify-between gap-3">
          {/* Badge Logo Game */}
          <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-2xl border-2 border-sepialine border-b-4 bg-paper/95 px-4 py-2 shadow-archive backdrop-blur-sm">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-maroon text-paper shadow-sm">
              <ScrollText className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-wide text-ink sm:text-xl">
              SEJARAH 3D
            </span>
          </div>

          {/* Ikon Bulat Kontrol & Audio */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={openGlobalControls}
              title="Panduan Kontrol"
              aria-label="Panduan Kontrol"
              className="btn-round"
            >
              <HelpCircle className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={toggleMute}
              title={muted ? 'Aktifkan Suara' : 'Bisukan Suara'}
              aria-label={muted ? 'Aktifkan Suara' : 'Bisukan Suara'}
              className="btn-round"
            >
              {muted ? <VolumeX className="h-5 w-5 text-sepia" /> : <Volume2 className="h-5 w-5" />}
            </button>
          </div>
        </header>

        {/* Bottom Center: Stage Selector + Tombol Chunky MULAI MAIN */}
        <div className="pointer-events-auto mx-auto mb-2 flex w-full max-w-md flex-col items-center gap-3.5 sm:mb-4">
          {/* Event Stage Selector (< Pill >) */}
          <div className="flex w-full items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => cycleEvent(-1)}
              disabled={!hasMultiple}
              aria-label="Peristiwa sebelumnya"
              className="btn-round h-11 w-11 shrink-0 disabled:opacity-40"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="flex min-w-0 flex-1 flex-col items-center rounded-2xl border-2 border-sepialine border-b-4 bg-paper/95 px-5 py-2.5 text-center shadow-archive backdrop-blur-sm">
              <h1 className="truncate font-display text-xl font-extrabold leading-tight text-ink sm:text-2xl">
                {activeEvent.title.replace(/^Peristiwa\s+/i, '')}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5">
                <span className="rounded-full bg-maroon px-2.5 py-0.5 font-ui text-[11px] font-bold text-paper">
                  {activeEvent.year}
                </span>
                <span className="rounded-full border border-sepialine bg-cream px-2.5 py-0.5 font-ui text-[11px] font-bold text-sepia">
                  {totalStages} Stage
                </span>
                {clearedCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-0.5 font-ui text-[11px] font-bold text-success">
                    <Check className="h-3 w-3" />
                    {clearedCount}/{totalStages}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => cycleEvent(1)}
              disabled={!hasMultiple}
              aria-label="Peristiwa berikutnya"
              className="btn-round h-11 w-11 shrink-0 disabled:opacity-40"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Indikator carousel bila lebih dari 1 peristiwa */}
          {hasMultiple && (
            <div className="flex items-center gap-1.5">
              {EVENTS_REGISTRY.map((ev, idx) => (
                <button
                  key={ev.slug}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  aria-label={`Pilih ${ev.title}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === selectedIndex ? 'w-6 bg-maroon' : 'w-2 bg-sepialine hover:bg-brass'
                  }`}
                />
              ))}
            </div>
          )}

          <span className="max-w-xs text-center text-[10px] font-bold text-sepia/80">
            Kamu bermain sebagai Raka, tokoh rekaan. Tokoh dan peristiwa lain diambil dari catatan sejarah.
          </span>

          {/* Tombol Utama Chunky Tactile */}
          {resumable ? (
            <div className="flex w-full max-w-xs flex-col items-stretch gap-2">
              <button
                type="button"
                onClick={() => {
                  setPlayerName('Raka');
                  resumeGame();
                }}
                className="btn-chunky w-full py-3.5 text-base sm:text-lg"
              >
                <Play className="h-5 w-5 fill-current" />
                <span>LANJUTKAN</span>
                <span className="text-xs font-bold opacity-80">
                  Babak {resumable.roomIndex + 1}/{totalStages}
                </span>
              </button>
              {confirmNew ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmNew(false);
                      setPlayerName('Raka');
                      newGame(activeEvent.slug);
                    }}
                    className="btn-primary flex-1 py-2 text-xs"
                  >
                    Ya, hapus progres
                  </button>
                  <button type="button" onClick={() => setConfirmNew(false)} className="btn-secondary flex-1 py-2 text-xs">
                    Batal
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => setConfirmNew(true)} className="btn-secondary w-full py-2 text-sm">
                  <RotateCcw className="h-4 w-4" />
                  <span>MULAI BARU</span>
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setPlayerName('Raka');
                startEvent(activeEvent.slug);
              }}
              className="btn-chunky w-full max-w-xs py-3.5 text-base sm:text-lg"
            >
              <Play className="h-5 w-5 fill-current" />
              <span>MULAI MAIN</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

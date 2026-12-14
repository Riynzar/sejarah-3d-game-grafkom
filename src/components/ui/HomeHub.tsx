import { useState } from 'react';
import {
  ScrollText, CheckCircle2, ChevronLeft, ChevronRight, Circle, HelpCircle, LockKeyhole,
  Map, Play, RotateCcw, Volume2, VolumeX,
} from 'lucide-react';
import { EVENTS_REGISTRY } from '../../data/eventsRegistry';
import { useGameStore } from '../../store/useGameStore';
import { LobbyDiorama } from '../3d/world/LobbyDiorama';
import { GameDialog } from './GameDialog';
import { GlobalControlsModal } from './GlobalControlsModal';
import { Stars } from './Stars';

type Panel = 'guide' | 'play' | 'journey' | 'restart';

export function HomeHub() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [panel, setPanel] = useState<Panel | null>(null);
  const showGuide = useGameStore((s) => s.showGlobalControls);
  const openGuide = useGameStore((s) => s.openGlobalControls);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const clearedRooms = useGameStore((s) => s.clearedRooms);
  const save = useGameStore((s) => s.save);
  const completedScores = useGameStore((s) => s.completedScores);
  const replayRoom = useGameStore((s) => s.replayRoom);
  const event = EVENTS_REGISTRY[selectedIndex];
  if (!event) return null;

  const cleared = clearedRooms[event.slug] ?? [];
  const saved = save?.slug === event.slug && event.rooms[save.roomIndex] ? save : null;
  const current = saved?.roomIndex ?? 0;
  const startLabel = saved ? 'Lanjutkan' : 'Mulai bermain';
  const close = () => setPanel(null);
  const cycle = (delta: number) => setSelectedIndex((selectedIndex + delta + EVENTS_REGISTRY.length) % EVENTS_REGISTRY.length);

  function play(restart = false) {
    const game = useGameStore.getState();
    if (game.showGlobalControls) game.closeGlobalControls();
    game.setPlayerName('Raka');
    if (restart) game.newGame(event.slug);
    else if (saved) game.resumeGame();
    else game.startEvent(event.slug);
  }

  function begin() {
    if (showGuide && !saved) setPanel('play');
    else play();
  }

  return (
    <main className="lobby">
      <header className="flex items-center gap-2">
        <div className="lobby-brand">
          <ScrollText size={30} className="rounded-lg bg-maroon p-1.5 text-paper" />
          SEJARAH 3D
        </div>
        <button className="lobby-tool" onClick={() => { openGuide(); setPanel('guide'); }} aria-label="Cara bermain" title="Cara bermain">
          <HelpCircle size={22} />
        </button>
        <button className="lobby-tool" onClick={toggleMute} aria-label={muted ? 'Aktifkan suara' : 'Bisukan suara'}>
          {muted ? <VolumeX size={21} /> : <Volume2 size={21} />}
        </button>
      </header>

      <div className="lobby-model"><LobbyDiorama event={event} /></div>
      <nav className="lobby-actions" aria-label="Menu permainan">
        <div className="flex items-center justify-center gap-2">
          {EVENTS_REGISTRY.length > 1 && (
            <button className="lobby-tool" aria-label="Peristiwa sebelumnya" onClick={() => cycle(-1)}><ChevronLeft /></button>
          )}
          <div className="lobby-title" aria-live="polite">
            <h1>{event.title.replace(/^Peristiwa\s+/i, '')}</h1>
            <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-bold">
              <span className="rounded-full bg-maroon px-2 py-0.5 text-paper">{event.year}</span>
              <span>{event.rooms.length} bagian</span>
              {cleared.length > 0 && <span className="flex items-center gap-1 text-success"><CheckCircle2 size={15} /> {cleared.length}/{event.rooms.length}</span>}
            </div>
          </div>
          {EVENTS_REGISTRY.length > 1 && (
            <button className="lobby-tool" aria-label="Peristiwa berikutnya" onClick={() => cycle(1)}><ChevronRight /></button>
          )}
        </div>
        <p className="mx-auto max-w-sm text-center text-sm leading-snug text-sepia">
          Kamu bermain sebagai Raka, tokoh rekaan. Tokoh dan peristiwa lain diambil dari catatan sejarah.
        </p>
        <button className="lobby-play" onClick={begin}>
          <Play size={20} fill="currentColor" />
          <span>{startLabel}</span>
          {saved && <span className="text-sm font-semibold">{event.rooms[current].babak}</span>}
        </button>
        <div className="flex items-center justify-center gap-1">
          <button className="btn-quiet text-sm text-ink" onClick={() => setPanel('journey')}>
            <Map size={17} /> Daftar babak
          </button>
          {saved && <button className="btn-quiet text-sm text-ink" onClick={() => setPanel('restart')}><RotateCcw size={16} /> Mulai dari awal</button>}
        </div>
      </nav>

      {(panel === 'guide' || panel === 'play') && (
        <GlobalControlsModal onDismiss={close} onPlay={panel === 'play' ? () => play() : undefined} />
      )}
      {panel === 'restart' && (
        <GameDialog title="konfirmasi" className="max-w-sm" onClose={close}>
          <div className="dialog-body">
            <h2 className="page-title pr-10">Mulai dari awal?</h2>
            <p className="mt-2">Simpanan perjalanan ini akan dihapus. Hasil perjalanan yang sudah tamat tetap tersimpan.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button className="btn-secondary grow" onClick={close}>Batal</button>
              <button className="btn-primary grow bg-danger hover:bg-maroon-dark" onClick={() => play(true)}>Hapus dan mulai</button>
            </div>
          </div>
        </GameDialog>
      )}
      {panel === 'journey' && (
        <GameDialog title="daftar babak" onClose={close} className="max-w-lg">
          <header className="dialog-header">
            <h2 className="page-title">Daftar babak</h2>
            <p className="text-sepia">{cleared.length} dari {event.rooms.length} bagian selesai</p>
            <p className="mt-1 text-sm text-sepia">Main ulang satu bagian tanpa mengubah simpanan atau bintangmu.</p>
          </header>
          <ol className="dialog-body divide-y divide-sepialine">
            {event.rooms.map((room, i) => {
              const done = cleared.includes(i);
              const active = current === i;
              const score = saved?.scores[i] ?? completedScores[event.slug]?.[i];
              return (
                <li key={room.id} className="flex items-center gap-3 py-3" aria-current={active ? 'step' : undefined}>
                  {done ? <CheckCircle2 className="shrink-0 text-success" /> : active ?
                    <Circle className="shrink-0 fill-forest-light text-forest" /> : <LockKeyhole size={21} className="shrink-0 text-sepia" />}
                  <div className="min-w-0 grow">
                    <p className="text-sm text-sepia">{room.babak} · {active && saved ? 'Lanjut di sini' : done ? 'Selesai' : active ? 'Terbuka' : 'Terkunci'}</p>
                    <p className={done || active ? 'font-bold text-forest' : 'text-sepia'}>{room.title}</p>
                  </div>
                  {done && (
                    <div className="flex shrink-0 flex-col items-center gap-1">
                      {score && room.mechanic.type !== 'cutscene_only' && <Stars score={score} room={room} />}
                      <button className="btn-secondary px-2 text-sm" aria-label={`Main ulang ${room.babak ?? room.title}`}
                        onClick={() => replayRoom(event.slug, i)}>Main ulang</button>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          <footer className="dialog-footer">
            <button className="btn-primary w-full" onClick={begin}>{startLabel} · {event.rooms[current].babak}</button>
          </footer>
        </GameDialog>
      )}
    </main>
  );
}

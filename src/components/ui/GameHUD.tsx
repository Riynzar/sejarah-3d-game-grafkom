import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight, CheckCircle2, ChevronDown, HelpCircle, Home, Menu, RotateCcw, Volume2, VolumeX, X,
} from 'lucide-react';
import { ArchiveIcon, JournalIcon } from './ArchiveIcons';
import { runtime, stopRhythm } from '../../store/runtime';
import { useTouchDevice } from './useTouchDevice';
import { Hotbar } from './story/Hotbar';
import { fmtName, getActiveEvent, getActiveRoom, isGamePaused, useGameStore } from '../../store/useGameStore';

export function GameHUD() {
  const event = useGameStore(getActiveEvent);
  const room = useGameStore(getActiveRoom);
  const roomIndex = useGameStore((s) => s.roomIndex);
  const roomPhase = useGameStore((s) => s.roomPhase);
  const progress = useGameStore((s) => s.progress);
  const progressNote = useGameStore((s) => s.progressNote);
  const inspectPrompt = useGameStore((s) => s.inspectPrompt);
  const interactPrompt = useGameStore((s) => s.interactPrompt);
  const toast = useGameStore((s) => s.toast);
  const muted = useGameStore((s) => s.muted);
  const touch = useTouchDevice();
  const paused = useGameStore(isGamePaused);
  const [menu, setMenu] = useState(false);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!menu) return;
    const outside = (e: PointerEvent) => {
      if (!nav.current?.contains(e.target as Node)) setMenu(false);
    };
    const dismiss = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false); };
    window.addEventListener('keydown', dismiss);
    window.addEventListener('pointerdown', outside);
    return () => {
      window.removeEventListener('keydown', dismiss);
      window.removeEventListener('pointerdown', outside);
    };
  }, [menu]);

  const playerName = useGameStore((s) => s.playerName);
  const openJournal = useGameStore((s) => s.openJournal);

  const exitToHub = useGameStore((s) => s.exitToHub);
  const openReading = useGameStore((s) => s.openReading);
  const openGlobalControls = useGameStore((s) => s.openGlobalControls);
  const restartRoom = useGameStore((s) => s.restartRoom);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const nextRoom = useGameStore((s) => s.nextRoom);

  if (!event || !room || paused) return null;
  const prompt = inspectPrompt ?? interactPrompt;
  const action = prompt?.match(/^\[([^\]]+)\]\s*(.*)$/);
  const note = roomPhase === 'cleared' ? '' : touch ? progressNote.replace(' [F]', '') : progressNote;
  const pct = Math.round(progress * 100);
  const showMeter = note.endsWith('%') && pct > 0;
  const isLastRoom = roomIndex >= event.rooms.length - 1;
  const books = (
    <>
      <button className="btn-quiet" onClick={() => { setMenu(false); openReading(); }} title="Arsip sejarah (B)" aria-label="Arsip sejarah">
        <ArchiveIcon /><span>Arsip</span>
      </button>
      <button className="btn-quiet" onClick={() => { setMenu(false); openJournal(); }} title="Jurnal" aria-label="Jurnal">
        <JournalIcon /><span>Jurnal</span>
      </button>
    </>
  );

  return (
    <div className="game-hud pointer-events-none fixed inset-0 z-30 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2">
        <details key={room.id} className="mission-sheet" open>
          <summary>
            <span className="flex grow flex-wrap items-baseline justify-between gap-x-2">
              <span className="mission-chapter"><span className="sr-only">Misi </span>{room.babak ?? `Bagian ${roomIndex + 1}`}</span>
              {note && note !== '0%' && (
                <span className="text-sm font-bold tabular-nums text-forest">
                  {room.mechanic.type !== 'stealth_escort' && <>{room.mechanic.progressLabel} </>}{note}
                </span>
              )}
            </span>
            <ChevronDown size={16} className="shrink-0 text-sepia" />
          </summary>
          <p>{roomPhase === 'cleared' ? room.title : fmtName(room.objective, playerName)}</p>
          {showMeter && <progress aria-label="Progres misi" value={pct} max={100} />}
        </details>

        <nav ref={nav} className="pointer-events-auto relative" aria-label="Menu permainan">
          <div className="mission-tools">
            {books}
            <button className="btn-icon" aria-expanded={menu} aria-label="Menu" onClick={() => setMenu(!menu)}>
              {menu ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
          {menu && (
            <div className="mission-menu archive-panel absolute right-0 top-full mt-2 grid p-1 animate-riseIn">
              <div className="menu-books">{books}</div>
              <button onClick={() => { setMenu(false); openGlobalControls(); }}><HelpCircle size={18} />Cara bermain</button>
              <button onClick={toggleMute}>
                {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                {muted ? 'Aktifkan suara' : 'Bisukan suara'}
              </button>
              <button onClick={() => { setMenu(false); restartRoom(); }}><RotateCcw size={18} />Ulangi babak</button>
              <button onClick={exitToHub}><Home size={18} />Kembali ke lobi</button>
            </div>
          )}
        </nav>
      </div>

      <div className="hud-bottom flex flex-col items-center gap-2 text-center">
        {toast && (
          <div role="status" key={toast.id}
            className={`rounded-lg px-4 py-2 font-semibold shadow-archive animate-riseIn ${
              toast.tone === 'danger' ? 'bg-danger text-paper' :
              toast.tone === 'success' ? 'bg-success text-paper' : 'bg-paper text-ink'
            }`}>
            {toast.text}
          </div>
        )}
        <RhythmMeter touch={touch} />
        {prompt && roomPhase === 'playing' && (
          <div className="interaction-hint" role="status">
            {action ? (
              <>
                <kbd>{touch ? 'Aksi' : action[1]}</kbd>
                {action[2]}
              </>
            ) : prompt}
          </div>
        )}
        <Hotbar />
        {roomPhase === 'cleared' && (
          <div className="archive-panel pointer-events-auto flex items-center gap-2 p-2">
            <CheckCircle2 className="text-success" />
            <span className="font-bold text-success">Babak selesai!</span>
            <button type="button" onClick={nextRoom} className="btn-primary">
              {isLastRoom ? 'Selesai' : 'Lanjut'} <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** Pengukur ritme 60fps untuk upacara bendera (Room 6). */
function RhythmMeter({ touch }: { touch: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const r = runtime.rhythm;
      if (wrapRef.current) {
        wrapRef.current.style.display = r.active ? 'block' : 'none';
        if (r.active) {
          wrapRef.current.style.borderColor =
            r.flash > 0 ? (r.flashGood ? '#2E6F40' : '#A82424') : '#C8B8A2';
        }
      }
      if (r.active && zoneRef.current && markerRef.current) {
        zoneRef.current.style.left = `${r.zoneStart * 100}%`;
        zoneRef.current.style.width = `${r.zoneWidth * 100}%`;
        markerRef.current.style.left = `${r.marker * 100}%`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={wrapRef}
      style={{ display: 'none' }}
      className="archive-panel w-72 max-w-full bg-paper/95 px-4 py-2.5 shadow-archive sm:w-80"
    >
      <div className="mb-1.5 flex items-center justify-between text-sm font-bold">
        <span className="text-success">{touch ? 'Aksi' : 'Spasi / E'} di zona hijau</span>
        <button className="btn-quiet pointer-events-auto text-sm" onClick={stopRhythm}>
          Jeda{!touch && ' (Esc)'}
        </button>
      </div>
      <div className="relative h-5 w-full overflow-hidden rounded-lg border-2 border-sepialine bg-cream">
        <div
          ref={zoneRef}
          className="absolute bottom-0 top-0 bg-success/80"
          style={{ left: '40%', width: '20%' }}
        />
        <div
          ref={markerRef}
          className="absolute bottom-0 top-0 w-2 -translate-x-1/2 rounded bg-maroon shadow"
          style={{ left: '0%' }}
        />
      </div>
    </div>
  );
}

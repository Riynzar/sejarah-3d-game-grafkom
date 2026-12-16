import { useEffect, useRef, useState } from 'react';
import { Keyboard, Sunrise } from 'lucide-react';
import { GameDialog } from '../GameDialog';
import { sfx } from '../../../audio/sfx';
import { getActiveRoom, useGameStore } from '../../../store/useGameStore';
import { runtime } from '../../../store/runtime';

/**
 * Minigame "Ketik Kilat" (`typing_spam`):
 * 1. Tekan tombol apa saja (atau ketuk layar) berulang kali untuk mengetik naskah sebelum fajar.
 * 2. Temukan perubahan kata yang dibuat Sayuti Melik.
 */
export function TypingSpamModal() {
  const open = useGameStore((s) => s.puzzle.open);
  const room = useGameStore(getActiveRoom);
  const closePuzzle = useGameStore((s) => s.closePuzzle);
  const solvePuzzle = useGameStore((s) => s.solvePuzzle);
  const addMistake = useGameStore((s) => s.addMistake);

  const cfg = room?.mechanic.type === 'typing_spam' ? room.mechanic : null;
  const [typed, setTyped] = useState(0);
  const [timeLeft, setTimeLeft] = useState(cfg?.timeLimit ?? 30);
  // Ikuti durasi aktual tiap percobaan tanpa mengubah penghitung waktu.
  const [duration, setDuration] = useState(timeLeft);
  const [phase, setPhase] = useState<'type' | 'late' | 'changes' | 'done'>('type');
  const [changeIdx, setChangeIdx] = useState(0);
  const [wrong, setWrong] = useState(false);
  const typedRef = useRef(0);

  const total = cfg?.text.length ?? 1;

  // Tokoh pemain terlihat mengetik di mesin tik selama minigame terbuka
  useEffect(() => {
    if (!open || !cfg) return;
    runtime.gesture.set('player', 'type');
    runtime.mood.set('player', 'determined');
    return () => {
      runtime.gesture.delete('player');
      runtime.mood.delete('player');
    };
  }, [open, cfg]);
  const cursor = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    cursor.current?.scrollIntoView({ block: 'nearest' });
  }, [typed]);

  // Hitung mundur menuju fajar
  useEffect(() => {
    if (!open || !cfg || phase !== 'type') return;
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 0.1) {
          setPhase('late');
          return 0;
        }
        return t - 0.1;
      });
    }, 100);
    return () => clearInterval(id);
  }, [open, cfg, phase]);

  const press = () => {
    if (!cfg || phase !== 'type') return;
    const n = Math.min(total, typedRef.current + cfg.charsPerPress);
    typedRef.current = n;
    setTyped(n);
    if (n % 3 === 0) sfx.tick();
    useGameStore.getState().setProgress((n / total) * 0.7, `${Math.round((n / total) * 100)}%`);
    if (n >= total) {
      sfx.success();
      setPhase('changes');
    }
  };

  // Tombol keyboard apa pun mengetik
  useEffect(() => {
    if (!open || !cfg || phase !== 'type') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.key === 'Escape') return;
      e.preventDefault();
      press();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!open || !cfg) return null;

  const restart = () => {
    addMistake();
    typedRef.current = 0;
    setTyped(0);
    setDuration(cfg.timeLimit);
    setTimeLeft(cfg.timeLimit);
    setPhase('type');
  };

  const change = cfg.changes[changeIdx];
  const options = change ? (changeIdx % 2 === 0 ? [change.after, change.decoy] : [change.decoy, change.after]) : [];

  const pickChange = (opt: string) => {
    if (!change) return;
    if (opt === change.after) {
      sfx.success();
      setWrong(false);
      const n = changeIdx + 1;
      setChangeIdx(n);
      useGameStore.getState().setProgress(0.7 + (0.3 * n) / cfg.changes.length, `${n}/${cfg.changes.length} kata`);
      if (n >= cfg.changes.length) setPhase('done');
    } else {
      sfx.miss();
      addMistake();
      setWrong(true);
    }
  };

  const finish = () => {
    typedRef.current = 0;
    setTyped(0);
    setChangeIdx(0);
    setPhase('type');
    setDuration(cfg.timeLimit);
    setTimeLeft(cfg.timeLimit);
    solvePuzzle();
  };

  const dawn = 1 - timeLeft / duration;

  return (
    <GameDialog title="mesin tik" onClose={closePuzzle} className={phase === 'type' ? 'h-[34rem] max-w-2xl' : 'max-w-2xl'}>
      <header className="dialog-header">
        <div className="eyebrow flex items-center gap-1.5">
          <Keyboard className="h-3.5 w-3.5" />
          <span>Mesin Tik Sayuti Melik</span>
        </div>
        {phase === 'type' || phase === 'late' ? (
          <div className="mt-2 flex items-center gap-2">
            <Sunrise className="h-4 w-4 shrink-0 text-brass-dark" />
            <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-sepialine bg-[#2B3550]">
              <div
                className="h-full bg-brass transition-[width]"
                style={{ width: `${dawn * 100}%` }}
              />
            </div>
            <span className="w-10 text-right font-ui text-sm font-bold text-ink">{Math.ceil(timeLeft)}s</span>
          </div>
        ) : (
          <h2 className="mt-0.5 font-display text-xl font-bold text-ink">Apa yang diubah Sayuti?</h2>
        )}
      </header>

      <div key={phase} className="dialog-body grow">
        {(phase === 'type' || phase === 'late') && (
          <>
            <div className="min-h-24 whitespace-pre-wrap text-base leading-relaxed text-ink">
              {cfg.text.slice(0, typed)}
              <span className="text-maroon" ref={cursor}>▍</span>
            </div>
            {phase === 'late' && (
              <div className="mt-3 rounded-lg border border-danger/50 bg-danger/10 p-3 text-center">
                <p className="font-reading text-base text-ink">Matahari sudah terbit sebelum naskah selesai diketik.</p>
                <button type="button" autoFocus onClick={restart} className="btn-primary mt-2 text-sm">
                  Ulangi dari awal
                </button>
              </div>
            )}
          </>
        )}

        {phase === 'changes' && change && (
          <div>
            <p className="font-reading text-base text-ink">
              Di konsep tulisan tangan tertulis <b>“{change.before}”</b>. Di naskah ketikan, Sayuti menggantinya menjadi…
            </p>
            <div className={`mt-3 grid gap-2 sm:grid-cols-2 ${wrong ? 'animate-shake' : ''}`}>
              {options.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => pickChange(o)}
                  className="answer"
                >
                  “{o}”
                </button>
              ))}
            </div>
            {wrong && <p role="status" className="mt-2 font-bold text-danger">Belum tepat. Coba pilihan lain.</p>}
            <p className="mt-2 text-sm font-bold text-sepia">
              Perubahan {changeIdx + 1}/{cfg.changes.length}
            </p>
          </div>
        )}

        {phase === 'done' && (
          <div className="rounded-lg border border-success/60 bg-success/10 p-4">
            <p className="font-display text-lg font-bold text-ink">Naskah selesai diketik!</p>
            <ul className="mt-2 space-y-1 font-reading text-base text-ink">
              {cfg.changes.map((c) => (
                <li key={c.before}>
                  “{c.before}” → <b>“{c.after}”</b>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {phase === 'type' && (
        <footer className="dialog-footer">
          <button type="button" className="btn-primary w-full select-none py-3"
            onPointerDown={(e) => { e.preventDefault(); press(); }}>
            Ketuk atau tekan tombol berulang
          </button>
        </footer>
      )}
      {phase === 'done' && (
        <footer className="dialog-footer">
          <button type="button" onClick={finish} className="btn-primary w-full" autoFocus>
            Selesai
          </button>
        </footer>
      )}
    </GameDialog>
  );
}

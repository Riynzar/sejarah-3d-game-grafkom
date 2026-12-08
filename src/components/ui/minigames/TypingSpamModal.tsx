import { useEffect, useRef, useState } from 'react';
import { Keyboard, Sunrise, X } from 'lucide-react';
import { sfx } from '../../../audio/sfx';
import { getActiveRoom, useGameStore } from '../../../store/useGameStore';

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
  const [phase, setPhase] = useState<'type' | 'late' | 'changes' | 'done'>('type');
  const [changeIdx, setChangeIdx] = useState(0);
  const [wrong, setWrong] = useState(false);
  const typedRef = useRef(0);

  const total = cfg?.text.length ?? 1;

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
    setTimeLeft(cfg.timeLimit);
    solvePuzzle();
  };

  const dawn = 1 - timeLeft / cfg.timeLimit;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/60 p-3 backdrop-blur-[2px] animate-fadeIn sm:p-4">
      <div className="archive-sheet relative flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden animate-riseIn">
        <header className="shrink-0 border-b border-sepialine px-5 pb-3 pt-4 pr-14 sm:px-6">
          <button type="button" onClick={closePuzzle} aria-label="Tutup" className="btn-round absolute right-3 top-3 h-9 w-9">
            <X className="h-4 w-4" />
          </button>
          <div className="eyebrow flex items-center gap-1.5">
            <Keyboard className="h-3.5 w-3.5" />
            <span>Mesin Tik Sayuti Melik</span>
          </div>
          {phase === 'type' || phase === 'late' ? (
            <div className="mt-2 flex items-center gap-2">
              <Sunrise className="h-4 w-4 shrink-0 text-brass-dark" />
              <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-sepialine bg-[#2B3550]">
                <div
                  className="h-full bg-gradient-to-r from-[#6B5B8E] via-[#E59A5B] to-[#F6D778] transition-all"
                  style={{ width: `${dawn * 100}%` }}
                />
              </div>
              <span className="w-10 text-right font-ui text-xs font-extrabold text-ink">{Math.ceil(timeLeft)}s</span>
            </div>
          ) : (
            <h2 className="mt-0.5 font-display text-xl font-bold text-ink">Apa yang diubah Sayuti?</h2>
          )}
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          {(phase === 'type' || phase === 'late') && (
            <>
              <div className="min-h-[9rem] whitespace-pre-wrap rounded-xl border border-sepialine bg-[#FBF8F0] px-4 py-3 font-mono text-[13px] leading-relaxed text-ink shadow-inner">
                {cfg.text.slice(0, typed)}
                <span className="animate-pulse">▍</span>
              </div>
              {phase === 'type' ? (
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    press();
                  }}
                  className="btn-chunky mt-3 w-full select-none py-4 text-base"
                >
                  TIK! (tekan tombol apa saja / ketuk berulang)
                </button>
              ) : (
                <div className="mt-3 rounded-xl border-2 border-danger/50 bg-danger/10 p-3 text-center">
                  <p className="font-reading text-sm text-ink">Matahari sudah terbit sebelum naskah selesai diketik.</p>
                  <button type="button" onClick={restart} className="btn-primary mt-2 text-xs">
                    Ulangi dari awal
                  </button>
                </div>
              )}
            </>
          )}

          {phase === 'changes' && change && (
            <div>
              <p className="font-reading text-sm text-ink">
                Di konsep tulisan tangan tertulis <b>“{change.before}”</b>. Di naskah ketikan, Sayuti menggantinya menjadi…
              </p>
              <div className={`mt-3 grid gap-2 sm:grid-cols-2 ${wrong ? 'animate-shake' : ''}`}>
                {options.map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => pickChange(o)}
                    className="rounded-xl border-2 border-sepialine bg-cream/80 px-4 py-3 text-left font-reading text-sm text-ink hover:border-maroon hover:bg-paper"
                  >
                    “{o}”
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] font-bold text-sepia">
                Perubahan {changeIdx + 1}/{cfg.changes.length}
              </p>
            </div>
          )}

          {phase === 'done' && (
            <div className="rounded-xl border-2 border-success/60 bg-success/10 p-4">
              <p className="font-display text-lg font-bold text-ink">Naskah selesai diketik!</p>
              <ul className="mt-2 space-y-1 font-reading text-sm text-ink">
                {cfg.changes.map((c) => (
                  <li key={c.before}>
                    “{c.before}” → <b>“{c.after}”</b>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {phase === 'done' && (
          <footer className="shrink-0 border-t border-sepialine bg-cream/60 px-5 py-3 sm:px-6">
            <button type="button" onClick={finish} className="btn-chunky w-full py-2.5 text-sm" autoFocus>
              Selesai
            </button>
          </footer>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { ArrowRight, MessagesSquare, X } from 'lucide-react';
import { sfx } from '../../../audio/sfx';
import { fmtName, getActiveRoom, useGameStore } from '../../../store/useGameStore';
import { Avatar } from '../story/Avatar';

/**
 * Minigame debat / perundingan (`dialogue_choice`).
 * Pemain memilih kalimat di setiap putaran. Pilihan yang kurang tepat dijelaskan lalu pemain memilih lagi.
 */
export function DialogueChoiceModal() {
  const open = useGameStore((s) => s.puzzle.open);
  const room = useGameStore(getActiveRoom);
  const name = useGameStore((s) => s.playerName);
  const closePuzzle = useGameStore((s) => s.closePuzzle);
  const solvePuzzle = useGameStore((s) => s.solvePuzzle);
  const addMistake = useGameStore((s) => s.addMistake);

  const [round, setRound] = useState(0);
  const [meter, setMeter] = useState(0.35);
  const [feedback, setFeedback] = useState<{ speaker: string; text: string; good: boolean } | null>(null);

  const total = room?.mechanic.type === 'dialogue_choice' ? room.mechanic.rounds.length : 0;
  useEffect(() => {
    if (total > 0) {
      const n = Math.min(round, total);
      useGameStore.getState().setProgress(n / total, `${n}/${total}`);
    }
  }, [round, total]);

  if (!open || !room || room.mechanic.type !== 'dialogue_choice') return null;
  const cfg = room.mechanic;
  const r = cfg.rounds[Math.min(round, cfg.rounds.length - 1)];
  const done = round >= cfg.rounds.length;

  const choose = (idx: number) => {
    const opt = r.options[idx];
    if (opt.good) {
      sfx.success();
      setMeter((m) => Math.min(1, m + 0.65 / cfg.rounds.length + 0.05));
    } else {
      sfx.miss();
      addMistake();
      setMeter((m) => Math.max(0, m - 0.12));
    }
    setFeedback({ speaker: opt.replySpeaker, text: opt.reply, good: opt.good });
  };

  const next = () => {
    if (!feedback) return;
    if (feedback.good) {
      setRound((x) => x + 1);
    }
    setFeedback(null);
  };

  const finish = () => {
    setRound(0);
    setMeter(0.35);
    setFeedback(null);
    solvePuzzle();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/55 p-3 backdrop-blur-[2px] animate-fadeIn sm:items-center sm:p-4">
      <div className="archive-sheet relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden animate-riseIn">
        <header className="shrink-0 border-b border-sepialine px-5 pb-3 pt-4 pr-14 sm:px-6">
          <button type="button" onClick={closePuzzle} aria-label="Tutup" className="btn-round absolute right-3 top-3 h-9 w-9">
            <X className="h-4 w-4" />
          </button>
          <div className="eyebrow flex items-center gap-1.5">
            <MessagesSquare className="h-3.5 w-3.5" />
            <span>
              Putaran {Math.min(round + 1, cfg.rounds.length)}/{cfg.rounds.length}
            </span>
          </div>
          <h2 className="mt-0.5 font-display text-xl font-bold text-ink sm:text-2xl">{cfg.title}</h2>
          {cfg.meterLabel && (
            <div className="mt-2">
              <div className="mb-1 flex justify-between text-[10px] font-extrabold uppercase tracking-wider text-sepia">
                <span>{cfg.meterLabel}</span>
                <span>{Math.round(meter * 100)}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full border border-sepialine bg-cream">
                <div
                  className="h-full bg-gradient-to-r from-brass to-success transition-all duration-500"
                  style={{ width: `${meter * 100}%` }}
                />
              </div>
            </div>
          )}
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          {!done && (
            <div className="flex gap-3 rounded-xl border border-sepialine bg-parchment px-4 py-3">
              <Avatar speaker={r.speaker} />
              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-maroon">{fmtName(r.speaker, name)}</div>
                <p className="mt-0.5 font-reading text-[15px] leading-relaxed text-ink">{fmtName(r.line, name)}</p>
              </div>
            </div>
          )}

          {feedback ? (
            <div
              className={`mt-3 rounded-xl border-2 px-4 py-3 ${
                feedback.good ? 'border-success/60 bg-success/10' : 'border-danger/50 bg-danger/10 animate-shake'
              }`}
            >
              <div className="flex gap-3">
                <Avatar speaker={feedback.speaker} />
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-sepia">{fmtName(feedback.speaker, name)}</div>
                  <p className="mt-0.5 font-reading text-[15px] leading-relaxed text-ink">{fmtName(feedback.text, name)}</p>
                </div>
              </div>
              {!feedback.good && <p className="mt-1.5 text-xs font-bold text-danger">Coba pilih kalimat lain.</p>}
            </div>
          ) : done ? (
            <div className="rounded-xl border-2 border-success/60 bg-success/10 px-4 py-3 text-center font-reading text-[15px] text-ink">
              Pembicaraan selesai.
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              {r.options.map((o, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => choose(i)}
                  className="w-full rounded-xl border-2 border-sepialine bg-cream/80 px-4 py-2.5 text-left font-reading text-sm leading-relaxed text-ink transition-colors hover:border-maroon hover:bg-paper"
                >
                  “{fmtName(o.text, name)}”
                </button>
              ))}
            </div>
          )}
        </div>

        {(feedback || done) && (
          <footer className="shrink-0 border-t border-sepialine bg-cream/60 px-5 py-3 sm:px-6">
            <button type="button" onClick={done ? finish : next} className="btn-chunky w-full py-2.5 text-sm" autoFocus>
              <span>{done ? 'Selesai' : feedback?.good ? 'Lanjut' : 'Pilih lagi'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </footer>
        )}
      </div>
    </div>
  );
}

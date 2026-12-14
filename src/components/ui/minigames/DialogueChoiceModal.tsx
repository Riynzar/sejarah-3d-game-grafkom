import { useEffect, useState } from 'react';
import { ArrowRight, MessagesSquare } from 'lucide-react';
import { GameDialog } from '../GameDialog';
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
    <GameDialog title="percakapan" onClose={closePuzzle} className="max-w-xl">
      <header className="dialog-header">
        <div className="eyebrow flex items-center gap-1.5">
          <MessagesSquare className="h-3.5 w-3.5" />
          <span>
            Putaran {Math.min(round + 1, cfg.rounds.length)}/{cfg.rounds.length}
          </span>
        </div>
        <h2 className="mt-0.5 font-display text-xl font-bold text-ink sm:text-2xl">{cfg.title}</h2>
        {cfg.meterLabel && (
          <div className="mt-2">
            <div className="mb-1 flex justify-between text-sm font-bold text-sepia">
              <span>{cfg.meterLabel}</span>
              <span>{Math.round(meter * 100)}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full border border-sepialine bg-cream">
              <div
                className="h-full bg-forest transition-[width] duration-200"
                style={{ width: `${meter * 100}%` }}
              />
            </div>
          </div>
        )}
      </header>

      <div className="dialog-body">
        {!done && (
          <div className="flex gap-3">
            <Avatar speaker={r.speaker} />
            <div>
              <div className="speaker">{fmtName(r.speaker, name)}</div>
              <p className="mt-0.5 font-reading text-base leading-relaxed text-ink">{fmtName(r.line, name)}</p>
            </div>
          </div>
        )}

        {feedback ? (
          <div
            role="status"
            className={`mt-3 rounded-lg border px-4 py-3 ${
              feedback.good ? 'border-success/60 bg-success/10' : 'border-danger/50 bg-danger/10 animate-shake'
            }`}
          >
            <div className="flex gap-3">
              <Avatar speaker={feedback.speaker} />
              <div>
                <div className="speaker">{fmtName(feedback.speaker, name)}</div>
                <p className="mt-0.5 font-reading text-base leading-relaxed text-ink">{fmtName(feedback.text, name)}</p>
              </div>
            </div>
            {!feedback.good && <p className="mt-1.5 text-sm font-bold text-danger">Coba pilih kalimat lain.</p>}
          </div>
        ) : done ? (
          <div className="rounded-lg border border-success/60 bg-success/10 px-4 py-3 text-center font-reading text-base text-ink">
            Pembicaraan selesai.
          </div>
        ) : (
          <div className="mt-3 space-y-2">
            <p className="font-bold text-forest">Pilih jawabanmu</p>
            {r.options.map((o, i) => (
              <button
                key={i}
                type="button"
                onClick={() => choose(i)}
                className="answer"
              >
                “{fmtName(o.text, name)}”
              </button>
            ))}
          </div>
        )}
      </div>

      {(feedback || done) && (
        <footer className="dialog-footer">
          <button type="button" onClick={done ? finish : next} className="btn-primary w-full" autoFocus>
            <span>{done ? 'Selesai' : feedback?.good ? 'Lanjut' : 'Pilih lagi'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </footer>
      )}
    </GameDialog>
  );
}

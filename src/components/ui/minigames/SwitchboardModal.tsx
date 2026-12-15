import { useState } from 'react';
import { BookText, Phone } from 'lucide-react';
import { GameDialog } from '../GameDialog';
import { sfx } from '../../../audio/sfx';
import { fmtName, getActiveRoom, useGameStore } from '../../../store/useGameStore';
import { Avatar } from '../story/Avatar';

const WRONG_REPLIES = [
  'Tuut... tuut... Tidak ada yang mengangkat.',
  'Halo? Maaf, salah sambung, Tuan.',
  'Bunyi berdengung. Sambungan ini mati.',
];

/**
 * Minigame papan operator telepon (`switchboard`).
 * Pilih kabel lalu colokkan ke lubang nomor yang tepat, sesuai urutan langkah.
 */
export function SwitchboardModal() {
  const open = useGameStore((s) => s.puzzle.open);
  const room = useGameStore(getActiveRoom);
  const name = useGameStore((s) => s.playerName);
  const closePuzzle = useGameStore((s) => s.closePuzzle);
  const solvePuzzle = useGameStore((s) => s.solvePuzzle);
  const addMistake = useGameStore((s) => s.addMistake);

  const [step, setStep] = useState(0);
  const [plugged, setPlugged] = useState<string | null>(null);
  const [reply, setReply] = useState<{ speaker: string; text: string; ok: boolean } | null>(null);
  const [showBook, setShowBook] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);

  if (!open || !room || room.mechanic.type !== 'switchboard') return null;
  const cfg = room.mechanic;
  const done = step >= cfg.steps.length;
  const cur = cfg.steps[Math.min(step, cfg.steps.length - 1)];

  const plug = (lineId: string) => {
    if (reply || done) return;
    setPlugged(lineId);
    if (lineId === cur.correctLineId) {
      sfx.success();
      setReply({ speaker: cur.speaker, text: cur.reply, ok: true });
    } else {
      sfx.miss();
      addMistake();
      setReply({ speaker: 'Telepon', text: WRONG_REPLIES[wrongCount % WRONG_REPLIES.length], ok: false });
      setWrongCount((c) => c + 1);
    }
  };

  const next = () => {
    if (reply?.ok) {
      const n = step + 1;
      setStep(n);
      useGameStore.getState().setProgress(n / cfg.steps.length, `${n}/${cfg.steps.length}`);
    }
    setReply(null);
    setPlugged(null);
  };

  const finish = () => {
    setStep(0);
    setReply(null);
    setPlugged(null);
    solvePuzzle();
  };

  return (
    <GameDialog title="papan telepon" onClose={closePuzzle} className="max-w-2xl">
      <header className="dialog-header">
        <div className="eyebrow flex items-center gap-1.5">
          <Phone className="h-3.5 w-3.5" />
          <span>Papan Operator Telepon</span>
        </div>
        <p className="mt-1 font-reading text-base font-semibold text-ink">
          {done ? 'Semua sambungan berhasil.' : fmtName(cur.prompt, name)}
        </p>
      </header>

      <div className="dialog-body">
        {/* Papan kayu berisi lubang colokan */}
        <div className="rounded-lg bg-[#704F36] p-2 sm:p-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {cfg.lines.map((l) => {
              const active = plugged === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => plug(l.id)}
                  aria-pressed={active}
                  disabled={!!reply || done}
                  className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2.5 transition-colors ${
                    active
                      ? reply?.ok
                        ? 'border-success bg-forest-light'
                        : 'border-danger bg-[#fbe0db]'
                      : 'border-sepialine bg-cream enabled:hover:bg-paper'
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-full border-4 ${
                      active ? 'border-maroon bg-ink' : 'border-[#3B2A1C] bg-[#1E1611]'
                    }`}
                  />
                  <span className="font-ui text-sm font-bold text-ink">{l.number}</span>
                  <span className="text-center font-reading text-[15px] leading-tight text-sepia">{l.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {reply && (
          <div
            role="status"
            ref={(el) => el?.scrollIntoView({ block: 'nearest' })}
            className={`mt-3 rounded-lg border px-4 py-3 ${
              reply.ok ? 'border-success/60 bg-success/10' : 'border-danger/50 bg-danger/10 animate-shake'
            }`}
          >
            <div className="flex gap-3">
              <Avatar speaker={reply.speaker} />
              <div>
                <div className="speaker">{fmtName(reply.speaker, name)}</div>
                <p className="mt-0.5 font-reading text-base leading-relaxed text-ink">{fmtName(reply.text, name)}</p>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          aria-expanded={showBook}
          onClick={() => setShowBook((v) => !v)}
          className="btn-quiet mt-2 text-maroon"
        >
          <BookText className="h-3.5 w-3.5" />
          {showBook ? 'Tutup buku telepon' : 'Buka buku telepon'}
        </button>
        {showBook && (
          <ul className="mt-2 space-y-2 border-t border-sepialine py-3 font-reading text-base leading-relaxed text-ink">
            {cfg.phonebook.map((t, i) => (
              <li key={i}>• {t}</li>
            ))}
          </ul>
        )}
      </div>

      {(reply || done) && (
        <footer className="dialog-footer">
          <button type="button" onClick={done ? finish : next} className="btn-primary w-full" autoFocus>
            {done ? 'Selesai' : reply?.ok ? 'Lanjut' : 'Coba sambungan lain'}
          </button>
        </footer>
      )}
    </GameDialog>
  );
}

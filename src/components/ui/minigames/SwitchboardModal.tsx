import { useState } from 'react';
import { BookText, Phone, X } from 'lucide-react';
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
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/60 p-3 backdrop-blur-[2px] animate-fadeIn sm:p-4">
      <div className="archive-sheet relative flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden animate-riseIn">
        <header className="shrink-0 border-b border-sepialine px-5 pb-3 pt-4 pr-14 sm:px-6">
          <button type="button" onClick={closePuzzle} aria-label="Tutup" className="btn-round absolute right-3 top-3 h-9 w-9">
            <X className="h-4 w-4" />
          </button>
          <div className="eyebrow flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5" />
            <span>Papan Operator Telepon</span>
          </div>
          <p className="mt-1 font-reading text-[15px] font-semibold text-ink">
            {done ? 'Semua sambungan berhasil.' : fmtName(cur.prompt, name)}
          </p>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          {/* Papan kayu berisi lubang colokan */}
          <div className="rounded-2xl border-4 border-[#5A3E28] bg-[#7A5638] p-3 shadow-inner sm:p-4">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {cfg.lines.map((l) => {
                const active = plugged === l.id;
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => plug(l.id)}
                    disabled={!!reply || done}
                    className={`flex flex-col items-center gap-1 rounded-xl border-2 px-2 py-2.5 transition-all ${
                      active
                        ? reply?.ok
                          ? 'border-success bg-success/25'
                          : 'border-danger bg-danger/20'
                        : 'border-[#C9A774] bg-[#F1E4C8] hover:bg-paper'
                    }`}
                  >
                    <span
                      className={`h-5 w-5 rounded-full border-4 ${
                        active ? 'border-maroon bg-ink' : 'border-[#3B2A1C] bg-[#1E1611]'
                      }`}
                    />
                    <span className="font-ui text-[11px] font-extrabold text-ink">{l.number}</span>
                    <span className="text-center font-reading text-[11px] leading-tight text-sepia">{l.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {reply && (
            <div
              className={`mt-3 rounded-xl border-2 px-4 py-3 ${
                reply.ok ? 'border-success/60 bg-success/10' : 'border-danger/50 bg-danger/10 animate-shake'
              }`}
            >
              <div className="flex gap-3">
                <Avatar speaker={reply.speaker} />
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-sepia">{fmtName(reply.speaker, name)}</div>
                  <p className="mt-0.5 font-reading text-[15px] leading-relaxed text-ink">{fmtName(reply.text, name)}</p>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowBook((v) => !v)}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-maroon underline-offset-2 hover:underline"
          >
            <BookText className="h-3.5 w-3.5" />
            {showBook ? 'Tutup buku telepon' : 'Buka buku telepon'}
          </button>
          {showBook && (
            <ul className="mt-2 space-y-1 rounded-xl border border-sepialine bg-parchment px-4 py-2.5 font-reading text-xs leading-relaxed text-ink">
              {cfg.phonebook.map((t, i) => (
                <li key={i}>• {t}</li>
              ))}
            </ul>
          )}
        </div>

        {(reply || done) && (
          <footer className="shrink-0 border-t border-sepialine bg-cream/60 px-5 py-3 sm:px-6">
            <button type="button" onClick={done ? finish : next} className="btn-chunky w-full py-2.5 text-sm" autoFocus>
              {done ? 'Selesai' : reply?.ok ? 'Lanjut' : 'Coba sambungan lain'}
            </button>
          </footer>
        )}
      </div>
    </div>
  );
}

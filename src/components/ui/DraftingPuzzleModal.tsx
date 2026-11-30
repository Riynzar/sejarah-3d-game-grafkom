import { useMemo, useState } from 'react';
import { Check, FileText, RotateCcw, X } from 'lucide-react';
import { sfx } from '../../audio/sfx';
import type { PuzzlePieceDef } from '../../data/types';
import { getActiveRoom, useGameStore } from '../../store/useGameStore';

/**
 * Modal penyusunan naskah untuk mekanik `puzzle_assemble` (Room 5: Perumusan Teks Proklamasi).
 * Menggunakan kartu fixed-height dengan isi scrollable dan tombol aksi menempel di bawah.
 */
export function DraftingPuzzleModal() {
  const open = useGameStore((s) => s.puzzle.open);
  const closePuzzle = useGameStore((s) => s.closePuzzle);
  const solvePuzzle = useGameStore((s) => s.solvePuzzle);
  const room = useGameStore(getActiveRoom);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState(false);

  const pieces: PuzzlePieceDef[] = useMemo(() => {
    if (!room || room.mechanic.type !== 'puzzle_assemble') return [];
    const arr = [...room.mechanic.pieces];
    if (arr.length === 3) return [arr[1], arr[2], arr[0]];
    return arr.reverse();
  }, [room]);

  const npcNames = useMemo(() => {
    const map = new Map<string, string>();
    if (room) {
      for (const n of room.npcs) map.set(n.id, n.name);
    }
    return map;
  }, [room]);

  if (!open || !room || room.mechanic.type !== 'puzzle_assemble') return null;

  const picked = selectedIds
    .map((id) => pieces.find((p) => p.id === id))
    .filter((p): p is PuzzlePieceDef => Boolean(p));
  const remaining = pieces.filter((p) => !selectedIds.includes(p.id));

  const togglePiece = (id: string) => {
    setWrongFlash(false);
    sfx.tick();
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const verifyOrder = () => {
    if (picked.length !== pieces.length) return;
    const correct = picked.every((p, idx) => p.order === idx);
    if (correct) {
      setSelectedIds([]);
      solvePuzzle();
    } else {
      sfx.miss();
      setWrongFlash(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-[2px] animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="puzzle-naskah-judul"
    >
      <div
        className={`archive-sheet relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden ${
          wrongFlash ? 'animate-shake' : 'animate-riseIn'
        }`}
      >
        <header className="shrink-0 border-b border-sepialine px-6 pb-3.5 pt-5 pr-14 sm:px-7">
          <button
            type="button"
            onClick={closePuzzle}
            aria-label="Tutup meja ketik"
            className="btn-round absolute right-3.5 top-3.5 h-9 w-9"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="eyebrow flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            <span>Meja Mesin Tik</span>
          </div>
          <h2 id="puzzle-naskah-judul" className="mt-0.5 font-display text-2xl font-bold text-ink">
            Susun Naskah Proklamasi
          </h2>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4 sm:px-7">
          {/* Lembar ketikan */}
          <div className="rounded-xl border border-sepialine bg-parchment p-3.5">
            <div className="mb-2 text-center font-display text-sm font-bold tracking-[0.22em] text-ink">
              P R O K L A M A S I
            </div>
            <div className="space-y-2">
              {pieces.map((_, slotIdx) => {
                const item = picked[slotIdx];
                return (
                  <div
                    key={slotIdx}
                    onClick={() => item && togglePiece(item.id)}
                    className={`min-h-[3rem] rounded-lg border px-3 py-2 text-xs transition-colors ${
                      item
                        ? 'cursor-pointer border-brass bg-paper hover:bg-cream'
                        : 'border-dashed border-sepialine bg-cream/40 text-sepia/70'
                    }`}
                  >
                    {item ? (
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="mr-1.5 inline-block font-ui text-[10px] font-bold text-maroon">
                            {slotIdx + 1}.
                          </span>
                          <span className="font-reading text-[13px] leading-relaxed text-ink">{item.text}</span>
                        </div>
                        <span className="shrink-0 text-[10px] font-semibold text-sepia">Lepas</span>
                      </div>
                    ) : (
                      <div className="flex h-full items-center py-1 italic">Bagian {slotIdx + 1}…</div>
                    )}
                  </div>
                );
              })}
            </div>
            {wrongFlash && (
              <p className="mt-2 text-center text-xs font-bold text-danger">
                Urutan belum tepat — susun kembali pembuka, isi, dan penutup.
              </p>
            )}
          </div>

          {/* Pilihan potongan rumusan */}
          <div className="mt-4">
            <div className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-sepia">
              Pilihan Kalimat ({remaining.length})
            </div>
            <div className="space-y-2">
              {remaining.map((pc) => (
                <button
                  key={pc.id}
                  type="button"
                  onClick={() => togglePiece(pc.id)}
                  className="w-full rounded-xl border-2 border-sepialine bg-cream/80 px-3.5 py-2.5 text-left transition-colors hover:border-maroon hover:bg-paper"
                >
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-brass-dark">
                    {npcNames.get(pc.fromNpcId) ?? 'Perumus'}
                  </div>
                  <div className="mt-0.5 font-reading text-xs leading-relaxed text-ink sm:text-[13px]">
                    “{pc.text}”
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <footer className="shrink-0 border-t border-sepialine bg-cream/60 px-6 py-3.5 sm:px-7">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedIds([]);
                setWrongFlash(false);
              }}
              className="btn-secondary text-xs"
              disabled={selectedIds.length === 0}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={verifyOrder}
              disabled={picked.length !== pieces.length}
              className="btn-chunky py-2.5 text-xs sm:text-sm"
            >
              <Check className="h-4 w-4" />
              <span>Ketik Naskah</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Check, FileText, RotateCcw } from 'lucide-react';
import { GameDialog } from './GameDialog';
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
    <GameDialog title="meja ketik" onClose={closePuzzle} className="max-w-xl">
      <header className="dialog-header">
        <div className="eyebrow flex items-center gap-1.5">
          <FileText className="h-3.5 w-3.5" />
          <span>Meja mesin tik</span>
        </div>
        <h2 id="puzzle-naskah-judul" className="mt-0.5 font-display text-2xl font-bold text-ink">
          Susun naskah Proklamasi
        </h2>
      </header>

      <div className="dialog-body">
        {/* Lembar ketikan */}
        <div className={wrongFlash ? 'animate-shake' : ''}>
          <div className="space-y-2">
            {pieces.map((_, slotIdx) => {
              const item = picked[slotIdx];
              return (
                <button
                  type="button"
                  disabled={!item}
                  key={slotIdx}
                  onClick={() => item && togglePiece(item.id)}
                  className={`min-h-12 w-full rounded-lg text-left border px-3 py-2 text-sm transition-colors ${
                    item
                      ? 'cursor-pointer border-brass bg-paper hover:bg-cream'
                      : 'border-dashed border-sepialine bg-cream/40 text-sepia'
                  }`}
                >
                  {item ? (
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="mr-1.5 inline-block font-ui text-sm font-bold text-maroon">
                          {slotIdx + 1}.
                        </span>
                        <span className="font-reading text-base leading-relaxed text-ink">{item.text}</span>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-sepia">Lepas</span>
                    </div>
                  ) : (
                    <div className="flex h-full items-center py-1 italic">Bagian {slotIdx + 1}…</div>
                  )}
                </button>
              );
            })}
          </div>
          {wrongFlash && (
            <p role="status" ref={(el) => el?.scrollIntoView({ block: 'nearest' })} className="mt-2 text-center font-bold text-danger">
              Urutan belum tepat — susun kembali pembuka, isi, dan penutup.
            </p>
          )}
        </div>

        {/* Pilihan potongan rumusan */}
        <div className="mt-4">
          <div className="mb-2 font-bold text-forest">
            Pilih kalimat berikutnya ({remaining.length})
          </div>
          <div className="space-y-2">
            {remaining.map((pc) => (
              <button
                key={pc.id}
                type="button"
                onClick={() => togglePiece(pc.id)}
                className="answer"
              >
                <div className="text-sm font-bold text-brass-dark">
                  {npcNames.get(pc.fromNpcId) ?? 'Perumus'}
                </div>
                <div className="mt-0.5 font-reading text-base leading-relaxed text-ink">
                  “{pc.text}”
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <footer className="dialog-footer">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedIds([]);
              setWrongFlash(false);
            }}
            className="btn-secondary px-2 text-[15px]"
            disabled={selectedIds.length === 0}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Ulang</span>
          </button>

          <button
            type="button"
            onClick={verifyOrder}
            disabled={picked.length !== pieces.length}
            className="btn-primary px-2 text-[15px]"
          >
            <Check className="h-4 w-4" />
            <span>Ketik</span>
          </button>
        </div>
      </footer>
    </GameDialog>
  );
}

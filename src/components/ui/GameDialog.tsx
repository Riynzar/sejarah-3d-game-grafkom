import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

/** Dialog bawaan menjaga fokus di dalam panel dan mengembalikannya saat ditutup. */
export function GameDialog({ title, onClose, children, className = '' }: {
  title: string;
  onClose?: () => void;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.focus({ preventScroll: true });
    dialog.querySelector('[aria-current="step"]')?.scrollIntoView({ block: 'nearest' });
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} aria-label={title} className={`game-dialog archive-sheet animate-riseIn ${className}`}
      onCancel={(e) => { e.preventDefault(); onClose?.(); }}>
      {onClose && (
        <button type="button" className="btn-icon absolute right-1.5 top-1.5" aria-label={`Tutup ${title}`} onClick={onClose}>
          <X size={20} />
        </button>
      )}
      {children}
    </dialog>
  );
}

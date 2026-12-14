import { Play } from 'lucide-react';
import { getActiveRoom, useGameStore } from '../../store/useGameStore';
import { ControlGuide } from './GlobalControlsModal';
import { GameDialog } from './GameDialog';

export function MechanicControlHint() {
  const show = useGameStore((s) => s.showMechanicHint);
  const close = useGameStore((s) => s.closeMechanicHint);
  const room = useGameStore(getActiveRoom);
  if (!show || !room) return null;
  const hint = room.controlHint;

  return (
    <GameDialog title={hint.mechanicName} className="max-w-md">
      <div className="dialog-body">
        <h2 className="page-title">{hint.mechanicName}</h2>
        <p className="mt-1">{hint.summary}</p>
        <ControlGuide pc={hint.pcInstruction} mobile={hint.mobileInstruction} />
      </div>
      <footer className="dialog-footer">
        <button onClick={close} className="btn-primary w-full"><Play size={16} /> Mulai misi</button>
      </footer>
    </GameDialog>
  );
}

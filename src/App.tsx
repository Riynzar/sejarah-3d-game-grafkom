import { Component, useEffect, type ErrorInfo, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { RoomArena } from './components/3d/world/RoomArena';
import { WorldLabelsLayer } from './components/3d/world/WorldLabels';
import { DraftingPuzzleModal } from './components/ui/DraftingPuzzleModal';
import { EventCompleteModal } from './components/ui/EventCompleteModal';
import { GameHUD } from './components/ui/GameHUD';
import { GlobalControlsModal } from './components/ui/GlobalControlsModal';
import { HistoricalPopup } from './components/ui/HistoricalPopup';
import { HomeHub } from './components/ui/HomeHub';
import { MechanicControlHint } from './components/ui/MechanicControlHint';
import { MobileControls } from './components/ui/MobileControls';
import { DialogueChoiceModal } from './components/ui/minigames/DialogueChoiceModal';
import { SwitchboardModal } from './components/ui/minigames/SwitchboardModal';
import { TypingSpamModal } from './components/ui/minigames/TypingSpamModal';
import { RadioDialModal } from './components/ui/minigames/RadioDialModal';
import { JournalModal } from './components/ui/story/JournalModal';
import { SequenceOverlay } from './components/ui/story/SequenceOverlay';
import { TalkOverlay } from './components/ui/story/TalkOverlay';
import { AudioDirector } from './audio/AudioDirector';
import { attachKeyboard, releaseAllInput } from './store/inputState';
import { getActiveRoom, isGamePaused, useGameStore } from './store/useGameStore';

/** ErrorBoundary ringan jika konteks WebGL tidak tersedia di perangkat pengguna. */
class CanvasBoundary extends Component<{ children: ReactNode; onBack: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(_err: Error, _info: ErrorInfo) {
    // Biarkan fallback merender pesan arsip yang rapi
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="paper-texture flex h-full w-full items-center justify-center p-6">
          <div className="archive-panel max-w-md p-6 text-center">
            <h2 className="font-display text-xl font-bold text-ink">Tampilan 3D Tidak Dapat Dimuat</h2>
            <p className="mt-2 font-reading text-sm text-sepia">
              Peramban ini tidak mendukung akselerasi WebGL yang diperlukan untuk menampilkan ruangan 3D.
            </p>
            <button type="button" onClick={this.props.onBack} className="btn-primary mt-5">
              Kembali ke Katalog Arsip
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  const screen = useGameStore((s) => s.screen);
  const room = useGameStore(getActiveRoom);
  const roomRunId = useGameStore((s) => s.roomRunId);
  const paused = useGameStore(isGamePaused);
  const exitToHub = useGameStore((s) => s.exitToHub);

  // Pasang kontrol keyboard global
  useEffect(() => attachKeyboard(), []);

  // Pastikan tombol yang masih tertahan dilepaskan ketika modal terbuka atau layar berganti
  useEffect(() => {
    if (paused) releaseAllInput();
  }, [paused, screen]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-parchment">
      <AudioDirector />
      {screen === 'hub' && <HomeHub />}

      {screen === 'playing' && room && (
        <div className="relative h-full w-full select-none">
          {/* Masa lalu sedikit bernuansa sepia; masa kini berwarna penuh */}
          <div
            className="absolute inset-0 transition-[filter] duration-700"
            style={{ filter: room.era === 'now' ? 'none' : 'sepia(0.28) saturate(0.9)' }}
          >
          <CanvasBoundary onBack={exitToHub}>
            <Canvas
              shadows
              dpr={[1, 2]}
              camera={{ fov: 42, near: 0.2, far: 100 }}
              gl={{ antialias: true }}
            >
              <RoomArena key={roomRunId} room={room} />
            </Canvas>
          </CanvasBoundary>
          </div>
          <WorldLabelsLayer />
          <GameHUD />
          <MobileControls />
          <MechanicControlHint />
          <HistoricalPopup />
          <DraftingPuzzleModal />
          <DialogueChoiceModal />
          <SwitchboardModal />
          <TypingSpamModal />
          <RadioDialModal />
          <JournalModal />
          <TalkOverlay />
          <SequenceOverlay />
        </div>
      )}

      {screen === 'complete' && <EventCompleteModal />}

      {/* Popup arahan kontrol PC & Mobile — muncul otomatis saat webgame pertama dibuka */}
      <GlobalControlsModal />
    </div>
  );
}

export default App;

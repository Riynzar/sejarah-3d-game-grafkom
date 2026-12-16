import { Component, Suspense } from 'react';
import type { ReactNode } from 'react';
import type { CharacterLook } from '../../../data/types';
import { fallbackModel } from '../../../data/characterModels';
import { ModelChibi } from './ModelChibi';

interface Props {
  look: CharacterLook;
  /** Fungsi pembaca kecepatan saat ini (dipanggil di dalam useFrame untuk animasi jalan). */
  getSpeed?: () => number;
  /** Aktifkan bobbing idle sedikit lebih ceria (mis. untuk panggung Lobby 3D). */
  showcase?: boolean;
  /** Fungsi pembaca apakah tokoh sedang berbicara (menggerakkan mulut model .glb). */
  getTalking?: () => boolean;
  /** ID tokoh di runtime (pose duduk, gestur, ekspresi). */
  actorId?: string;
  /** Mata terpejam (mis. tokoh sedang pingsan/tidur). */
  getSleeping?: () => boolean;
}

/**
 * Tokoh 3D dari model .glb (Hunyuan + rig). Selama model dimuat tidak ada yang digambar,
 * jadi tidak ada karakter pengganti yang muncul lalu bertumpuk dengan model aslinya.
 * Tokoh tanpa model memakai model figuran umum (lihat `fallbackModel`).
 */
export function ChibiCharacter(props: Props) {
  const model = props.look.model ?? fallbackModel(props.look);
  return (
    <ModelErrorBoundary key={model}>
      <Suspense fallback={null}>
        <ModelChibi
          look={{ ...props.look, model }}
          getSpeed={props.getSpeed}
          getTalking={props.getTalking}
          getSleeping={props.getSleeping}
          showcase={props.showcase}
          actorId={props.actorId}
        />
      </Suspense>
    </ModelErrorBoundary>
  );
}

/** Jika file .glb gagal dimuat (hilang/rusak), tokoh tidak digambar dan galat dicatat di konsol. */
class ModelErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.error('Model tokoh gagal dimuat:', err);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

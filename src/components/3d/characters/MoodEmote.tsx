import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mood } from '../../../data/types';
import { runtime } from '../../../store/runtime';
import { WorldLabel } from '../world/WorldLabels';

/** Simbol ekspresi bergaya komik di atas kepala tokoh. */
export const MOOD_EMOTE: Record<Mood, string> = {
  neutral: '',
  happy: '♪',
  angry: '💢',
  surprised: '❗',
  sad: '💧',
  thinking: '…',
  worried: '💦',
  determined: '🔥',
};

/** Emote di atas kepala, mengikuti `runtime.mood` tanpa memicu render ulang React. */
export function MoodEmote({ id }: { id: string }) {
  const el = useRef<HTMLDivElement>(null);
  const last = useRef<Mood>('neutral');
  useFrame(() => {
    const m = runtime.mood.get(id) ?? 'neutral';
    const box = el.current;
    if (!box) return;
    if (m !== last.current) {
      last.current = m;
      box.textContent = MOOD_EMOTE[m];
      box.dataset.mood = m;
      box.style.opacity = m === 'neutral' ? '0' : '1';
      box.classList.remove('emote-pop');
      void box.offsetWidth;
      box.classList.add('emote-pop');
    }
  });
  return (
    <WorldLabel position={[0.42, 1.72, 0]} center>
      <div ref={el} className="mood-emote" style={{ opacity: 0 }} />
    </WorldLabel>
  );
}

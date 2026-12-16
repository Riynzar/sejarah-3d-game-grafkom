import { speakerId } from '../../../data/characterModels';
import { usePortrait } from './usePortrait';

/** Potret bulat kecil pembicara (dipakai di modal minigame). */
export function Avatar({ speaker, npcId, size = 44 }: { speaker: string; npcId?: string; size?: number }) {
  const src = usePortrait(speakerId(speaker, npcId));
  if (!src) return null;
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      width={size}
      height={size}
      className="shrink-0 rounded-full border-2 border-brass bg-cream object-cover object-top"
      style={{ width: size, height: size }}
    />
  );
}

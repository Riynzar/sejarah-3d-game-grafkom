import type { Mood } from '../../../data/types';
import { usePortrait } from './usePortrait';

/**
 * Potret tokoh dengan ekspresi: cahaya latar berwarna, simbol komik (💢 ❗ 💧 …),
 * dan gerak (gemetar, melompat, menunduk). Wajah model TIDAK digambari ulang —
 * setiap model punya letak mata/mulut berbeda, jadi alis/mulut tempelan akan bertabrakan.
 */
export function ExpressivePortrait({
  id,
  mood = 'neutral',
  className = '',
  flip = false,
  alt = '',
}: {
  id: string | undefined;
  mood?: Mood;
  className?: string;
  flip?: boolean;
  alt?: string;
}) {
  const src = usePortrait(id);
  if (!src) return null;
  // Jangan menimpa posisi dari pemanggil: di Tailwind `relative` mengalahkan `absolute`,
  // sehingga potret yang seharusnya menempel di atas kotak dialog malah ikut alur dan melayang.
  const positioned = /(^|\s)(absolute|fixed|sticky)(\s|$)/.test(className);
  return (
    <div className={`${positioned ? '' : 'relative'} select-none ${className}`} style={{ transform: flip ? 'scaleX(-1)' : undefined }}>
      <div key={mood} className={`h-full w-full mood-anim-${mood}`}>
        {GLOW[mood] && (
          <div
            className="pointer-events-none absolute inset-[8%] rounded-full blur-xl"
            style={{ background: `radial-gradient(circle, ${GLOW[mood]} 0%, transparent 70%)` }}
            aria-hidden
          />
        )}
        <img src={src} alt={alt} draggable={false} className="relative h-full w-full object-contain" />
      </div>
      {mood !== 'neutral' && (
        <span
          key={`b-${mood}`}
          className="mood-badge absolute right-[10%] top-[8%] text-2xl sm:text-3xl"
          style={{ transform: flip ? 'scaleX(-1)' : undefined }}
        >
          {BADGE[mood]}
        </span>
      )}
    </div>
  );
}

const BADGE: Record<Mood, string> = {
  neutral: '',
  happy: '✨',
  angry: '💢',
  surprised: '❗',
  sad: '💧',
  thinking: '💭',
  worried: '💦',
  determined: '🔥',
};

/** Warna cahaya latar per suasana hati (di belakang potret, tidak menimpa wajah). */
const GLOW: Record<Mood, string | null> = {
  neutral: null,
  happy: 'rgba(250, 210, 90, 0.55)',
  angry: 'rgba(214, 60, 40, 0.5)',
  surprised: 'rgba(250, 240, 200, 0.6)',
  sad: 'rgba(90, 130, 200, 0.45)',
  thinking: 'rgba(180, 170, 230, 0.45)',
  worried: 'rgba(120, 190, 220, 0.45)',
  determined: 'rgba(240, 130, 50, 0.5)',
};

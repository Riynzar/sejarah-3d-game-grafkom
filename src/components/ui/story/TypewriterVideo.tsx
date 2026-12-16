import { useEffect, useState } from 'react';
import { sceneFx } from '../../../audio/engine';

/**
 * "Video" mesin tik: huruf diketik satu per satu (dengan bunyi tuts dan lonceng tiap baris),
 * lalu kertas ditarik keluar dari mesin tik.
 */
export function TypewriterVideo({ text, caption }: { text: string; caption?: string }) {
  const [n, setN] = useState(0);
  const [out, setOut] = useState(false);

  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setN(i);
      const ch = text[i - 1];
      if (ch === '\n') {
        sceneFx('bell');
      } else if (ch && ch !== ' ' && i % 2 === 0) sceneFx('key');
      if (i >= text.length) {
        clearInterval(id);
        setTimeout(() => {
          sceneFx('paper');
          setOut(true);
        }, 600);
      }
    }, 38);
    return () => clearInterval(id);
  }, [text]);

  const typed = text.slice(0, n);
  const lines = typed.split('\n').length;

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-end overflow-hidden" style={{ background: 'radial-gradient(ellipse at 50% 70%, #5a3c24, #140d08 75%)' }}>
      {caption && (
        <div className="absolute left-4 top-4 rounded border border-paper/60 bg-ink/50 px-2.5 py-1 font-ui text-[11px] font-bold uppercase tracking-[0.18em] text-paper">
          {caption}
        </div>
      )}
      {/* Kertas: naik mengikuti baris yang diketik, lalu keluar dari mesin */}
      <div className="relative z-10 mb-[-2px] w-[min(30rem,82vw)]" style={{ height: '62vh' }}>
        <div
          className={`absolute inset-x-0 bottom-0 bg-[#f6efdc] px-7 pt-6 shadow-2xl ${out ? 'paper-out' : ''}`}
          style={{
            height: '74vh',
            transform: out ? undefined : `translateY(${Math.max(0, 52 - lines * 3.6)}vh)`,
            transition: out ? undefined : 'transform 0.25s ease-out',
            filter: 'sepia(0.25)',
          }}
        >
          <pre className="story-sepia-text whitespace-pre-wrap text-[11px] leading-[1.55] text-[#1d1712] sm:text-[13px]">
            {typed}
            {!out && <span className="caret-blink">▌</span>}
          </pre>
        </div>
      </div>
      {/* Mesin tik */}
      <div className="relative z-20 w-[min(40rem,96vw)]">
        <div className="mx-auto h-5 w-[86%] rounded-full bg-[#1e1a17] shadow-lg" />
        <div className="relative mx-auto -mt-1 h-28 rounded-t-[2.5rem] bg-gradient-to-b from-[#3c3732] to-[#211d1a] px-6 pt-4 shadow-2xl sm:h-36">
          <div className="mx-auto h-2 w-2/3 rounded bg-[#8c7a5a]" />
          <div className="mt-3 grid grid-cols-10 gap-1.5 px-2 sm:gap-2">
            {Array.from({ length: 30 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square rounded-full border-2 border-[#b8a888] bg-[#ece2c8] shadow-inner"
                style={{ transform: i === (n * 7) % 30 && !out ? 'translateY(2px) scale(0.92)' : undefined }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

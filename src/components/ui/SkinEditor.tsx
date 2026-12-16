import { Suspense, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Check, Lock, Settings, Star, Trash2, User, X } from 'lucide-react';
import {
  CLOTH_COLORS,
  DEFAULT_AVATAR,
  DEFAULT_AVATAR_P,
  HAIR_COLORS,
  HAIR_STYLES,
  AVATAR_SHOP,
  SHOP,
  SKIN_TONES,
  lookFromAvatar,
  type AccStyle,
  type AvatarConfig,
  type ShopSlot,
} from '../../data/avatar';
import { starBalance, useGameStore } from '../../store/useGameStore';
import { ChibiCharacter } from '../3d/characters/ChibiCharacter';
import { usePortrait } from './story/usePortrait';

/* ------------------------------ Potret kecil pemain ------------------------------ */

export function PlayerBadge({ size = 32 }: { size?: number }) {
  const src = usePortrait('raka');
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-brass bg-cream"
      style={{ width: size, height: size }}
    >
      {src ? <img src={src} alt="" className="h-full w-full object-cover object-top" draggable={false} /> : <User className="h-1/2 w-1/2 text-sepia" />}
    </span>
  );
}

/* ------------------------------ Pratinjau 3D ------------------------------ */

function Turntable({ avatar }: { avatar: AvatarConfig }) {
  const g = useRef<Group>(null);
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.5;
  });
  return (
    <group ref={g} position={[0, -0.75, 0]}>
      <ChibiCharacter look={{ ...lookFromAvatar(avatar), scale: 1 }} showcase />
    </group>
  );
}

function AvatarPreview({ avatar }: { avatar: AvatarConfig }) {
  return (
    <Canvas camera={{ position: [0, 0.35, 3.1], fov: 34 }} dpr={[1, 2]} shadows={false}>
      <hemisphereLight args={['#fff6e8', '#6b5a48', 1.5]} />
      <directionalLight position={[2, 3, 3]} intensity={2.2} />
      <directionalLight position={[-2, 2, -2]} intensity={0.8} color="#c9d8ff" />
      <Suspense fallback={null}>
        <Turntable avatar={avatar} />
      </Suspense>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.76, 0]}>
        <circleGeometry args={[0.9, 40]} />
        <meshStandardMaterial color="#d9c39a" />
      </mesh>
    </Canvas>
  );
}

/* ------------------------------ Potongan UI ------------------------------ */

function Swatches({ colors, value, onPick }: { colors: string[]; value: string; onPick: (c: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onPick(c)}
          aria-label={`Warna ${c}`}
          className={`h-7 w-7 rounded-full border-2 transition-transform ${value === c ? 'scale-110 border-maroon ring-2 ring-maroon/30' : 'border-sepialine'}`}
          style={{ background: c }}
        />
      ))}
    </div>
  );
}

function Section({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return (
    <section className="mb-4">
      <div className="mb-1.5 flex items-baseline justify-between">
        <h3 className="font-ui text-[11px] font-extrabold uppercase tracking-[0.14em] text-sepia">{title}</h3>
        {note && <span className="text-[10px] font-bold text-success">{note}</span>}
      </div>
      {children}
    </section>
  );
}

type Tab = 'profil' | 'rambut' | 'top' | 'bottom' | 'shoes' | 'acc';
const TABS: { id: Tab; label: string }[] = [
  { id: 'profil', label: 'Profil' },
  { id: 'rambut', label: 'Kulit & Rambut' },
  { id: 'top', label: 'Baju' },
  { id: 'bottom', label: 'Celana/Rok' },
  { id: 'shoes', label: 'Sepatu' },
  { id: 'acc', label: 'Aksesori' },
];

/* ------------------------------ Editor ------------------------------ */

/**
 * Edit Skin: nama & tampilan tokoh pemain.
 * Gratis: jenis kelamin, warna kulit, gaya & warna rambut, warna pakaian yang sudah dimiliki.
 * Ditukar bintang: baju, celana/rok, sepatu, aksesori (lihat SHOP di data/avatar.ts).
 */
export function SkinEditor({ firstRun = false }: { firstRun?: boolean }) {
  const open = useGameStore((s) => s.skinOpen);
  if (!open && !firstRun) return null;
  return <SkinEditorBody firstRun={firstRun} />;
}

function SkinEditorBody({ firstRun }: { firstRun: boolean }) {
  const close = useGameStore((s) => s.closeSkin);
  const saveProfile = useGameStore((s) => s.saveProfile);
  const buyItem = useGameStore((s) => s.buyItem);
  const owned = useGameStore((s) => s.owned);
  const stars = useGameStore(starBalance);
  const storedName = useGameStore((s) => s.playerName);
  const storedAvatar = useGameStore((s) => s.avatar);

  const [name, setName] = useState(storedName === 'Raka' && firstRun ? '' : storedName);
  const [a, setA] = useState<AvatarConfig>(storedAvatar);
  const [tab, setTab] = useState<Tab>('profil');
  const [msg, setMsg] = useState<string | null>(null);

  const set = (patch: Partial<AvatarConfig>) => setA((x) => ({ ...x, ...patch }));
  const has = (slot: ShopSlot, id: string) => owned.includes(`${slot}:${id}`);

  const pickItem = (slot: ShopSlot, id: string, price: number) => {
    if (!has(slot, id)) {
      if (stars < price) {
        setMsg(`Bintang kurang. Butuh ★${price}, kamu punya ★${stars}. Kumpulkan bintang dengan menyelesaikan babak.`);
        return;
      }
      if (!buyItem(`${slot}:${id}`)) return;
      setMsg(`Berhasil ditukar dengan ★${price}!`);
    }
    if (slot === 'acc') {
      const acc = a.acc.includes(id as AccStyle) ? a.acc.filter((x) => x !== id) : [...a.acc, id as AccStyle];
      set({ acc });
    } else set({ [slot]: id } as Partial<AvatarConfig>);
  };

  const done = () => {
    saveProfile(name.trim() || 'Raka', a);
    close();
  };

  const items = (slot: ShopSlot) =>
    SHOP.filter((i) => i.slot === slot).map((i) => {
      const own = has(slot, i.id);
      const active = slot === 'acc' ? a.acc.includes(i.id as AccStyle) : a[slot] === i.id;
      return (
        <button
          key={i.id}
          type="button"
          onClick={() => pickItem(slot, i.id, i.price)}
          className={`relative flex flex-col items-center gap-0.5 rounded-xl border-2 px-2 py-2 text-center transition-colors ${
            active ? 'border-maroon bg-maroon/10' : own ? 'border-sepialine bg-cream/80 hover:border-brass' : 'border-dashed border-sepialine bg-paper/60 hover:border-brass'
          }`}
        >
          <span className="text-2xl leading-none">{i.icon}</span>
          <span className="text-[11px] font-bold leading-tight text-ink">{i.label}</span>
          {own ? (
            active && <Check className="absolute right-1 top-1 h-3.5 w-3.5 text-maroon" />
          ) : (
            <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 text-[10px] font-extrabold ${stars >= i.price ? 'bg-brass text-paper' : 'bg-sepialine/60 text-sepia'}`}>
              {stars >= i.price ? <Star className="h-2.5 w-2.5 fill-current" /> : <Lock className="h-2.5 w-2.5" />} {i.price}
            </span>
          )}
        </button>
      );
    });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-2 backdrop-blur-[2px] animate-fadeIn sm:p-4" role="dialog" aria-modal="true">
      <div className="archive-sheet relative flex max-h-[96vh] w-full max-w-4xl flex-col overflow-hidden animate-riseIn">
        <header className="flex shrink-0 items-center gap-3 border-b border-sepialine px-4 py-3 pr-14 sm:px-6">
          <div>
            <div className="eyebrow">{firstRun ? 'Selamat datang!' : AVATAR_SHOP ? 'Edit Skin' : 'Profil'}</div>
            <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">{firstRun ? 'Siapa namamu?' : 'Tokohmu'}</h2>
          </div>
          {AVATAR_SHOP && (
            <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-brass bg-cream px-3 py-1 font-ui text-sm font-extrabold text-brass-dark">
              <Star className="h-4 w-4 fill-current" /> {stars}
            </span>
          )}
          {!firstRun && (
            <button type="button" onClick={close} aria-label="Tutup" className="btn-round absolute right-3 top-3 h-9 w-9">
              <X className="h-4 w-4" />
            </button>
          )}
        </header>

        <div className="grid min-h-0 flex-1 grid-rows-[220px_1fr] sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] sm:grid-rows-1">
          <div className="relative bg-[radial-gradient(circle_at_50%_40%,#fff6e0,#e3cfa6)]">
            <AvatarPreview avatar={a} />
            <div className="absolute inset-x-0 bottom-2 text-center font-display text-lg font-extrabold text-ink drop-shadow">{name || 'Raka'}</div>
          </div>

          <div className="flex min-h-0 flex-col">
            <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-sepialine px-3 pt-2">
              {(!AVATAR_SHOP ? [] : firstRun ? TABS.slice(0, 2) : TABS).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`whitespace-nowrap rounded-t-lg px-3 py-1.5 font-ui text-xs font-extrabold ${tab === t.id ? 'bg-maroon text-paper' : 'text-sepia hover:text-maroon'}`}
                >
                  {t.label}
                </button>
              ))}
            </nav>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3 sm:px-5">
              {tab === 'profil' && (
                <>
                  <Section title="Nama">
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && done()}
                      maxLength={16}
                      placeholder="Raka"
                      autoFocus={firstRun}
                      className="w-full rounded-xl border-2 border-sepialine bg-paper px-4 py-2 font-display text-lg font-bold text-ink outline-none focus:border-maroon"
                    />
                    <p className="mt-1 text-[11px] text-sepia">Namamu dipakai di semua dialog. Bisa diubah kapan saja lewat tombol profil di halaman depan.</p>
                  </Section>
                  <Section title="Tokoh" note={AVATAR_SHOP ? 'Gratis' : undefined}>
                    <div className="grid grid-cols-2 gap-2">
                      {(['l', 'p'] as const).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() =>
                            setA((x) =>
                              x.gender === g
                                ? x
                                : {
                                    ...x,
                                    gender: g,
                                    hair: (g === 'p' ? DEFAULT_AVATAR_P : DEFAULT_AVATAR).hair,
                                    bottom: has('bottom', x.bottom) ? (g === 'p' && x.bottom === 'pendek' ? 'rok' : g === 'l' && x.bottom === 'rok' ? 'pendek' : x.bottom) : x.bottom,
                                  },
                            )
                          }
                          className={`rounded-xl border-2 px-3 py-2.5 font-ui text-sm font-extrabold ${a.gender === g ? 'border-maroon bg-maroon/10 text-maroon' : 'border-sepialine bg-cream/70 text-ink'}`}
                        >
                          {g === 'l' ? '👦 Laki-laki' : '👧 Perempuan'}
                        </button>
                      ))}
                    </div>
                  </Section>
                  {firstRun && (
                    <p className="rounded-xl border border-sepialine bg-parchment px-3 py-2 text-[12px] leading-relaxed text-ink">
                      Kamu bermain sebagai anak dari masa kini yang terlempar ke tahun 1945.
                      {AVATAR_SHOP && ' Selesaikan babak untuk mengumpulkan ★, lalu tukarkan dengan baju, sepatu, dan aksesori di Edit Skin.'}
                    </p>
                  )}
                </>
              )}
              {tab === 'rambut' && (
                <>
                  <Section title="Warna kulit" note="Gratis">
                    <Swatches colors={SKIN_TONES} value={a.skin} onPick={(c) => set({ skin: c })} />
                  </Section>
                  <Section title="Gaya rambut" note="Gratis">
                    <div className="grid grid-cols-4 gap-1.5">
                      {HAIR_STYLES.map((h) => (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => set({ hair: h.id })}
                          className={`rounded-lg border-2 px-1.5 py-1.5 text-[11px] font-bold ${a.hair === h.id ? 'border-maroon bg-maroon/10 text-maroon' : 'border-sepialine bg-cream/70 text-ink'}`}
                        >
                          {h.label}
                        </button>
                      ))}
                    </div>
                  </Section>
                  <Section title={a.hair === 'kerudung' ? 'Warna kerudung' : 'Warna rambut'} note="Gratis">
                    <Swatches colors={a.hair === 'kerudung' ? CLOTH_COLORS : HAIR_COLORS} value={a.hairColor} onPick={(c) => set({ hairColor: c })} />
                  </Section>
                </>
              )}
              {tab === 'top' && (
                <>
                  <Section title="Baju">
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{items('top')}</div>
                  </Section>
                  <Section title="Warna baju" note="Gratis">
                    <Swatches colors={CLOTH_COLORS} value={a.topColor} onPick={(c) => set({ topColor: c })} />
                  </Section>
                  <Section title="Warna aksen (kerah, motif, dasi)" note="Gratis">
                    <Swatches colors={CLOTH_COLORS} value={a.accent} onPick={(c) => set({ accent: c })} />
                  </Section>
                </>
              )}
              {tab === 'bottom' && (
                <>
                  <Section title="Celana / rok">
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{items('bottom')}</div>
                  </Section>
                  <Section title="Warna" note="Gratis">
                    <Swatches colors={CLOTH_COLORS} value={a.bottomColor} onPick={(c) => set({ bottomColor: c })} />
                  </Section>
                </>
              )}
              {tab === 'shoes' && (
                <>
                  <Section title="Sepatu">
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{items('shoes')}</div>
                  </Section>
                  <Section title="Warna" note="Gratis">
                    <Swatches colors={CLOTH_COLORS} value={a.shoesColor} onPick={(c) => set({ shoesColor: c })} />
                  </Section>
                </>
              )}
              {tab === 'acc' && (
                <>
                  <Section title="Aksesori (boleh lebih dari satu)">
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{items('acc')}</div>
                  </Section>
                  <Section title="Warna aksesori" note="Gratis">
                    <Swatches colors={CLOTH_COLORS} value={a.accColor} onPick={(c) => set({ accColor: c })} />
                  </Section>
                </>
              )}
              {msg && <p className="rounded-lg bg-cream px-3 py-2 text-[12px] font-bold text-ink">{msg}</p>}
            </div>
            <footer className="flex shrink-0 gap-2 border-t border-sepialine bg-cream/60 px-4 py-3 sm:px-5">
              {!firstRun && (
                <button type="button" onClick={close} className="btn-secondary flex-1 py-2.5 text-sm">
                  Batal
                </button>
              )}
              <button type="button" onClick={done} disabled={firstRun && !name.trim()} className="btn-chunky flex-[2] py-2.5 text-sm disabled:opacity-50">
                <Check className="h-4 w-4" /> {firstRun ? 'Mulai petualangan' : 'Simpan'}
              </button>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Layar nama yang muncul sekali saja saat pertama kali bermain. */
export function FirstRunProfile() {
  const nameSet = useGameStore((s) => s.nameSet);
  if (nameSet) return null;
  return <SkinEditor firstRun />;
}

/* ------------------------------ Pengaturan ------------------------------ */

/** Menu pengaturan: tempat tombol hapus progres (jauh dari tombol main supaya tidak terpencet). */
export function SettingsMenu({
  hasProgress,
  onReset,
  onRestart,
  onClose,
}: {
  hasProgress: boolean;
  onReset: () => void;
  onRestart?: () => void;
  onClose: () => void;
}) {
  const [confirm, setConfirm] = useState('');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4 animate-fadeIn" role="dialog" aria-modal="true">
      <div className="archive-sheet relative w-full max-w-sm p-5 animate-riseIn">
        <button type="button" onClick={onClose} aria-label="Tutup" className="btn-round absolute right-3 top-3 h-9 w-9">
          <X className="h-4 w-4" />
        </button>
        <div className="eyebrow flex items-center gap-1.5">
          <Settings className="h-3.5 w-3.5" /> Pengaturan
        </div>
        <h2 className="mt-1 font-display text-xl font-bold text-ink">Data permainan</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink">
          Progres disimpan otomatis di peramban ini. Menghapus progres mengembalikan semua babak ke awal. Nama,
          tampilan tokoh, bintang, dan barang yang sudah ditukar tetap tersimpan.
        </p>
        {onRestart && (
          <button type="button" onClick={onRestart} className="btn-secondary mt-4 w-full">
            Mulai lagi dari Babak 1
          </button>
        )}
        {hasProgress ? (
          <div className="mt-4 rounded-xl border-2 border-danger/40 bg-danger/5 p-3">
            <label className="block text-[12px] font-bold text-ink">
              Ketik <b>HAPUS</b> untuk mengonfirmasi:
              <input
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="mt-1 w-full rounded-lg border-2 border-sepialine bg-paper px-3 py-1.5 font-ui text-sm outline-none focus:border-danger"
              />
            </label>
            <button
              type="button"
              disabled={confirm.trim().toUpperCase() !== 'HAPUS'}
              onClick={onReset}
              className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-danger px-3 py-2 text-sm font-extrabold text-paper disabled:opacity-40"
            >
              <Trash2 className="h-4 w-4" /> Hapus progres babak
            </button>
          </div>
        ) : (
          <p className="mt-4 text-sm font-bold text-sepia">Belum ada progres yang tersimpan.</p>
        )}
      </div>
    </div>
  );
}

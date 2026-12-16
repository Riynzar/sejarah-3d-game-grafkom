import { useEffect, useState } from 'react';
import {
  ACESFilmicToneMapping,
  Box3,
  DirectionalLight,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { EVENTS_REGISTRY } from '../../../data/eventsRegistry';
import { EXTRA_LOOKS, portraitOf, withCharacterModel } from '../../../data/characterModels';
import { lookFromAvatar, AVATAR_SHOP, SIMPLE_AVATAR_PORTRAIT } from '../../../data/avatar';
import type { CharacterLook } from '../../../data/types';
import { applyAvatar } from '../../3d/characters/avatar';
import { useGameStore } from '../../../store/useGameStore';

/**
 * Potret dialog. Tokoh dengan model asli memakai PNG di public/portraits/.
 * Tokoh tanpa model asli (John/Jane Doe) dan avatar pemain dipotret saat main
 * dengan satu renderer tersembunyi, lalu disimpan di cache memori.
 */
const cache = new Map<string, Promise<string>>();
const sceneCache = new Map<string, Promise<Object3D>>();
let renderer: WebGLRenderer | null = null;
const loader = new GLTFLoader();
const SIZE = 384;

function getRenderer() {
  if (!renderer) {
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
  }
  return renderer;
}

function loadModel(url: string) {
  let p = sceneCache.get(url);
  if (!p) {
    p = loader.loadAsync(url).then((g) => g.scene);
    sceneCache.set(url, p);
  }
  return p;
}

async function renderPortrait(look: CharacterLook): Promise<string> {
  if (!look.model) return '';
  const base = await loadModel(look.model);
  const m = cloneSkinned(base);
  if (look.avatar) applyAvatar(m, look.avatar);
  m.traverse((o) => {
    if (o.name === 'Mulut' || o.name === 'Kelopak_Mata') o.scale.y = 0.001;
  });
  const scene = new Scene();
  scene.add(new HemisphereLight('#fff6e8', '#6b5a48', 1.6));
  const key = new DirectionalLight('#ffe9cc', 2.4);
  key.position.set(1.5, 2.5, 3);
  scene.add(key);
  const rim = new DirectionalLight('#c9d8ff', 1.2);
  rim.position.set(-2, 2, -2);
  scene.add(rim);
  scene.add(m);
  // Bingkai kepala: pakai kotak kepala saja supaya topi tinggi / varian tersembunyi tidak menggeser
  const head = m.getObjectByName('Kepala');
  const box = new Box3().setFromObject(head ?? m);
  const size = box.getSize(new Vector3());
  const c = box.getCenter(new Vector3());
  const h = Math.max(size.y, 0.3);
  const target = new Vector3(c.x, c.y - h * 0.18, c.z);
  const cam = new PerspectiveCamera(26, 1, 0.01, 100);
  const dist = h * 4.2;
  cam.position.set(target.x + dist * 0.28, target.y + h * 0.1, target.z + dist);
  cam.lookAt(target);
  const r = getRenderer();
  r.render(scene, cam);
  return r.domElement.toDataURL('image/png');
}

/** Cari `look` NPC dengan ID ini di semua peristiwa. */
function lookOf(id: string): CharacterLook | undefined {
  if (EXTRA_LOOKS[id]) return EXTRA_LOOKS[id];
  for (const ev of EVENTS_REGISTRY)
    for (const room of ev.rooms) {
      const n = room.npcs.find((x) => x.id === id);
      if (n) return n.look;
    }
  return undefined;
}

const DEFAULT_LOOK: CharacterLook = { shirt: '#DDD3BE', pants: '#4B443B', hat: 'peci', hatColor: '#2A2522' };

export function portraitKey(id: string | undefined, avatarJson: string) {
  return id === 'raka' ? `raka:${avatarJson}` : (id ?? '');
}

/** URL potret untuk ID tokoh (atau 'raka' = avatar pemain). undefined bila tidak ada. */
export function usePortrait(id: string | undefined): string | undefined {
  const avatar = useGameStore((s) => s.avatar);
  const staticSrc = id === 'raka' && !AVATAR_SHOP ? SIMPLE_AVATAR_PORTRAIT[avatar.gender] : portraitOf(id);
  const key = id === 'raka' ? `raka:${JSON.stringify(avatar)}` : id ? `npc:${id}` : '';
  const [state, setState] = useState<{ key: string; src?: string }>({ key: '' });

  useEffect(() => {
    if (staticSrc || !id || typeof document === 'undefined') return;
    let p = cache.get(key);
    if (!p) {
      const look =
        id === 'raka' ? lookFromAvatar(avatar) : withCharacterModel(id, lookOf(id) ?? DEFAULT_LOOK);
      p = renderPortrait(look).catch(() => '');
      cache.set(key, p);
    }
    let alive = true;
    p.then((src) => alive && setState({ key, src: src || undefined }));
    return () => {
      alive = false;
    };
  }, [id, key, staticSrc, avatar]);

  if (staticSrc) return staticSrc;
  return state.key === key ? state.src : undefined;
}

import { useEffect, useId, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3, type Group } from 'three';

interface LabelEntry {
  id: string;
  content: ReactNode;
  center: boolean;
}

const entries = new Map<string, LabelEntry>();
const domNodes = new Map<string, HTMLDivElement>();
const listeners = new Set<() => void>();
let snapshot: LabelEntry[] = [];

function emit() {
  snapshot = Array.from(entries.values());
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function getSnapshot() {
  return snapshot;
}

const projected = new Vector3();

interface WorldLabelProps {
  position?: [number, number, number];
  center?: boolean;
  children: ReactNode;
}

/**
 * Label HTML terproyeksi dari posisi 3D tanpa membuat React root terpisah
 * (menghindari galat unmount sinkron React 19 / StrictMode pada drei <Html>).
 */
export function WorldLabel({ position = [0, 0, 0], center = false, children }: WorldLabelProps) {
  const id = useId();
  const anchor = useRef<Group>(null);

  useEffect(() => {
    entries.set(id, { id, content: children, center });
    emit();
  }, [id, children, center]);

  useEffect(() => {
    return () => {
      entries.delete(id);
      domNodes.delete(id);
      emit();
    };
  }, [id]);

  useFrame(({ camera, size }) => {
    const el = domNodes.get(id);
    const g = anchor.current;
    if (!el || !g) return;

    // Cek visibilitas seluruh ancestor (mis. NPC yang masih tersembunyi)
    let visible = true;
    let cur: typeof g.parent | typeof g = g;
    while (cur) {
      if (!cur.visible) {
        visible = false;
        break;
      }
      cur = cur.parent;
    }
    if (!visible) {
      el.style.display = 'none';
      return;
    }

    g.getWorldPosition(projected);
    projected.project(camera);
    if (projected.z > 1) {
      el.style.display = 'none';
      return;
    }
    const x = (projected.x * 0.5 + 0.5) * size.width;
    const y = (-projected.y * 0.5 + 0.5) * size.height;
    el.style.display = '';
    el.style.transform = center
      ? `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
      : `translate3d(${x}px, ${y}px, 0)`;
  });

  return <group ref={anchor} position={position} />;
}

/** Lapisan overlay DOM tempat seluruh `WorldLabel` dirender di atas Canvas 3D. */
export function WorldLabelsLayer() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden select-none">
      {items.map((item) => (
        <div
          key={item.id}
          ref={(el) => {
            if (el) domNodes.set(item.id, el);
            else domNodes.delete(item.id);
          }}
          style={{ display: 'none', willChange: 'transform' }}
          className="absolute left-0 top-0"
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}

import { runtime } from '../../../store/runtime';

/** Nilai pose 0 (berdiri) .. 1 (berbaring) yang dihaluskan per tokoh. */
const poseValue = new Map<string, number>();

/** Terapkan pose berbaring/berdiri ke grup tubuh tokoh (dipanggil di useFrame tokoh). */
export function applyPose(id: string, body: { rotation: { x: number }; position: { y: number } } | null, dt: number) {
  if (!body) return;
  const target = runtime.pose.get(id) === 'lie' ? 1 : 0;
  let v = poseValue.get(id) ?? target;
  v += (target - v) * Math.min(1, dt * 3.2);
  if (Math.abs(target - v) < 0.002) v = target;
  poseValue.set(id, v);
  body.rotation.x = (-Math.PI / 2) * v;
  body.position.y = 0.16 * v;
}

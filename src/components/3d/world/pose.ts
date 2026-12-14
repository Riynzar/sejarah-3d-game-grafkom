import { runtime } from '../../../store/runtime';

/** Mulai langsung berbaring, lalu haluskan gerakan saat tokoh bangun. */
export function applyPose(id: string, body: { rotation: { x: number }; position: { y: number } } | null, dt: number) {
  if (!body) return;
  const lying = runtime.pose.get(id) === 'lie';
  const current = body.rotation.x / (-Math.PI / 2);
  let v = lying ? 1 : current * Math.max(0, 1 - dt * 3.2);
  if (v < 0.002) v = 0;
  body.rotation.x = (-Math.PI / 2) * v;
  body.position.y = 0.16 * v;
}

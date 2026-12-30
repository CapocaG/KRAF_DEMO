import { useRef, type PointerEvent } from "react";
import type { Point } from "./surface";
type Pose = { size: number; angle: number };
type Touch = PointerEvent<HTMLCanvasElement>;
const midpoint = (a: Point, b: Point) => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
function point(e: Touch) {
  const box = e.currentTarget.getBoundingClientRect();
  const { width, height } = e.currentTarget;
  // Account for any letterboxing inside the canvas on short screens.
  const scale = Math.min(box.width / width, box.height / height);
  return {
    x: (e.clientX - box.left - box.width / 2) / scale + width / 2,
    y: (e.clientY - box.top - box.height / 2) / scale + height / 2,
  };
}

export function transformPose(
  start: Pose,
  a: Point,
  b: Point,
  p: Point,
  q: Point,
) {
  const ratio = distance(p, q) / Math.max(1, distance(a, b));
  const turn =
    Math.atan2(q.y - p.y, q.x - p.x) - Math.atan2(b.y - a.y, b.x - a.x);
  return {
    size: Math.max(30, Math.min(140, Math.round(start.size * ratio))),
    angle: Math.round(
      ((start.angle + (turn * 180) / Math.PI + 900) % 360) - 180,
    ),
  };
}

export function useGestures(
  origin: Point | undefined,
  pose: Pose,
  position: (p: Point) => void,
  set: (pose: Pose) => void,
) {
  const points = useRef(new Map<number, Point>());
  const start = useRef<{
    a: Point;
    b?: Point;
    center: Point;
    pose: Pose;
    tap: boolean;
  } | null>(null);
  function begin(tap: boolean) {
    const [a, b] = points.current.values();
    start.current = a && origin ? { a, b, center: origin, pose, tap } : null;
  }
  function finish(e: Touch) {
    if (!points.current.delete(e.pointerId)) return;
    if (e.type === "pointerup" && start.current?.tap) position(point(e));
    begin(false);
  }
  return {
    onPointerDown(e: Touch) {
      if (!origin || e.button !== 0 || points.current.size >= 2) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      points.current.set(e.pointerId, point(e));
      begin(points.current.size === 1);
    },
    onPointerMove(e: Touch) {
      const base = start.current;
      if (!origin || !base || !points.current.has(e.pointerId)) return;
      points.current.set(e.pointerId, point(e));
      const [p, q] = points.current.values();
      if (base.tap && distance(p, base.a) < 3) return;
      base.tap = false;
      const old = base.b ? midpoint(base.a, base.b) : base.a;
      const next = q ? midpoint(p, q) : p;
      if (q && base.b) set(transformPose(base.pose, base.a, base.b, p, q));
      position({
        x: base.center.x + next.x - old.x,
        y: base.center.y + next.y - old.y,
      });
    },
    onPointerUp: finish,
    onPointerCancel: finish,
    onLostPointerCapture: finish,
  };
}

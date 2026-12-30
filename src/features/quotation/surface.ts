import type { Fit } from "./fitRegion";

export type Point = { x: number; y: number };
export type Surface = Fit & {
  estimated: boolean;
  outline: Path2D;
  mask: Uint8Array;
  w: number;
  h: number;
  scale: number;
};

export function inside(s: Surface, p: Point) {
  const x = Math.floor(p.x * s.scale),
    y = Math.floor(p.y * s.scale);
  return x >= 0 && x < s.w && y >= 0 && y < s.h && s.mask[y * s.w + x] === 1;
}

// Sample both sides of the silhouette perpendicular to the limb axis.
// When the photo crops the skin on both sides, assume a flatter surface.
function section(s: Surface, p: Point, c: number, sn: number) {
  const step = 1 / s.scale;
  function edge(sign: number) {
    let d = step;
    while (inside(s, { x: p.x + sign * d * c, y: p.y + sign * d * sn }))
      d += step;
    return d - step * 0.5;
  }
  const left = edge(-1),
    right = edge(1);
  const radius = (right + left) / 2;
  return { center: (right - left) / 2, radius };
}

// A circular cross-section is viewed orthographically. Depth z determines
// the visible normal. Arc length, rather than screen x, indexes the ink.
export function surfacePoint(x: number, radius: number) {
  const z = Math.sqrt(Math.max(0, radius * radius - x * x));
  return { arc: radius * Math.atan2(x, z), normal: z / radius };
}

export function project(
  ctx: CanvasRenderingContext2D,
  ink: HTMLCanvasElement,
  s: Surface,
  anchor: Point,
  size: number,
  angle: number,
  patch: HTMLCanvasElement,
  maxSide = 640,
) {
  const axis = (s.angle * Math.PI) / 180;
  const c = Math.cos(axis),
    sn = Math.sin(axis);
  const mid = section(s, anchor, c, sn);
  // Fit a gently tapered cylinder through neighbouring sections. Smooth
  // the silhouette in the axial direction to avoid following mask pixels.
  const span = Math.max(3 / s.scale, mid.radius * 0.68);
  function sample(t: number) {
    const p = { x: anchor.x - sn * t, y: anchor.y + c * t };
    return inside(s, p) ? section(s, p, c, sn) : mid;
  }
  const upper = sample(-span),
    lower = sample(span);
  const slope = (a: number, b: number) =>
    Math.max(-0.35, Math.min(0.35, (a - b) / (2 * span)));
  const taper = slope(lower.radius, upper.radius);
  const bend = slope(lower.center, upper.center);
  const width = (1.5 * s.radius * size) / 100;
  const fullSide = Math.ceil(width * 0.8) * 2;
  const side = Math.min(maxSide, fullSide);
  const resolution = side / fullSide;
  if (patch.width !== side) patch.width = patch.height = side;
  const pc = patch.getContext("2d", { willReadFrequently: true })!;
  const half = side / 2;
  pc.clearRect(0, 0, side, side);
  pc.save();
  pc.translate(half, half);
  pc.rotate((angle * Math.PI) / 180);
  const factor = (width * resolution) / Math.max(ink.width, ink.height);
  pc.scale(factor, factor);
  pc.drawImage(ink, -ink.width / 2, -ink.height / 2);
  pc.restore();
  const src = pc.getImageData(0, 0, side, side).data;
  const result = pc.createImageData(side, side);
  const out = result.data;
  const origin = surfacePoint(-mid.center, mid.radius).arc * resolution;
  for (let row = 0; row < side; row++) {
    const y = row - half + 0.5;
    const radius = Math.max(
      mid.radius * resolution * 0.55,
      mid.radius * resolution + y * taper,
    );
    const center = mid.center * resolution + y * bend;
    const start = Math.max(0, Math.ceil(half + center - radius));
    const end = Math.min(side, half + center + radius);
    for (let col = start; col < end; col++) {
      const x = col - half + 0.5 - center;
      if (Math.abs(x) >= radius) continue;
      const { arc, normal } = surfacePoint(x, radius);
      const u = half + arc - origin - 0.5;
      if (u < 0 || u >= side - 1) continue;
      const l = Math.floor(u),
        t = u - l;
      const a = (row * side + l) * 4,
        b = (row * side + col) * 4;
      for (let k = 0; k < 3; k++)
        out[b + k] = src[a + k] * (1 - t) + src[a + k + 4] * t;
      out[b + 3] =
        (src[a + 3] * (1 - t) + src[a + 7] * t) *
        (0.64 + 0.22 * normal) *
        Math.min(1, normal * 6);
    }
  }
  pc.putImageData(result, 0, 0);
  ctx.save();
  ctx.clip(s.outline);
  ctx.translate(anchor.x, anchor.y);
  ctx.rotate(axis);
  ctx.globalCompositeOperation = "multiply";
  ctx.drawImage(patch, -fullSide / 2, -fullSide / 2, fullSide, fullSide);
  ctx.restore();
}

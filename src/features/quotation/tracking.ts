import { inside, type Surface, type Point } from "./surface";

// A principal axis has two equivalent directions. Choose the one nearest
// the previous frame so a horizontal arm doesn't flip the design by 180°.
export function continuousAngle(previous: number, current: number) {
  return current + 180 * Math.round((previous - current) / 180);
}

type Observation = { surface: Surface; gray: Uint8Array; anchor: Point };

export function follow(
  previous: Observation | null,
  surface: Surface,
  gray: Uint8Array,
): Observation {
  const center = { x: surface.x, y: surface.y };
  if (
    !previous ||
    previous.surface.w !== surface.w ||
    previous.surface.h !== surface.h
  )
    return { surface, gray, anchor: center };
  const old = previous.surface;
  const angle = continuousAngle(old.angle, surface.angle);
  surface.angle = old.angle + 0.68 * (angle - old.angle);
  surface.radius = 0.38 * old.radius + 0.62 * surface.radius;
  const rotation = ((surface.angle - old.angle) * Math.PI) / 180;
  const c = Math.cos(rotation),
    sn = Math.sin(rotation),
    ratio = surface.radius / old.radius;
  const dx = previous.anchor.x - old.x,
    dy = previous.anchor.y - old.y;
  const predicted = {
    x: center.x + (dx * c - dy * sn) * ratio,
    y: center.y + (dx * sn + dy * c) * ratio,
  };

  // Match a patch of local skin texture around the selected point. This
  // captures translation along the limb even when its silhouette barely moves.
  const { w, h, scale } = surface;
  const px = Math.floor(previous.anchor.x * old.scale),
    py = Math.floor(previous.anchor.y * old.scale);
  const tx = Math.floor(predicted.x * scale),
    ty = Math.floor(predicted.y * scale);
  let best = Infinity,
    bx = tx,
    by = ty;
  const step = Math.max(1, Math.round((old.radius * old.scale) / 12));
  const samples: number[] = [];
  let min = 255,
    max = 0;
  for (let j = -4; j <= 4; j++)
    for (let i = -4; i <= 4; i++) {
      const x = px + i * step,
        y = py + j * step;
      if (x < 0 || x >= w || y < 0 || y >= h || !old.mask[y * w + x]) continue;
      const value = previous.gray[y * w + x];
      min = Math.min(min, value);
      max = Math.max(max, value);
      samples.push(
        Math.round((i * c - j * sn) * step * ratio),
        Math.round((i * sn + j * c) * step * ratio),
        value,
      );
    }
  function search(x0: number, y0: number, range: number, stride: number) {
    for (let y = y0 - range; y <= y0 + range; y += stride)
      for (let x = x0 - range; x <= x0 + range; x += stride) {
        if (x < 0 || y < 0 || x >= w || y >= h || !surface.mask[y * w + x])
          continue;
        let loss = 0;
        for (let k = 0; k < samples.length; k += 3) {
          const u = x + samples[k],
            v = y + samples[k + 1];
          loss +=
            u < 0 || u >= w || v < 0 || v >= h
              ? 64
              : Math.abs(gray[v * w + u] - samples[k + 2]);
        }
        const score =
          (loss * 3) / samples.length + 0.11 * Math.hypot(x - tx, y - ty);
        if (score < best) {
          best = score;
          bx = x;
          by = y;
        }
      }
  }
  if (max - min > 12 && samples.length >= 60) {
    search(tx, ty, 18, 3);
    search(bx, by, 2, 1);
  }
  const match =
    best < 20 ? { x: (bx + 0.5) / scale, y: (by + 0.5) / scale } : predicted;
  const anchor = inside(surface, match) ? match : center;
  return { surface, gray, anchor };
}

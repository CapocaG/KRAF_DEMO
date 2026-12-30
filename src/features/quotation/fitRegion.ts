export type Fit = { x: number; y: number; radius: number; angle: number };

// Two-pass chamfer distance. The best inscribed disk stays clear of edges,
// clothing and background even when the limb is off-centre.
export function fitRegion(mask: Uint8Array, w: number, h: number): Fit | null {
  const distance = new Float32Array(mask.length);
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (mask[i])
        distance[i] = Math.min(
          distance[i - 1] + 1,
          distance[i - w] + 1,
          distance[i - w - 1] + Math.SQRT2,
          distance[i - w + 1] + Math.SQRT2,
        );
    }
  let best = 0,
    score = 0;
  for (let y = h - 2; y > 0; y--)
    for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (!mask[i]) continue;
      const r = (distance[i] = Math.min(
        distance[i],
        distance[i + 1] + 1,
        distance[i + w] + 1,
        distance[i + w + 1] + Math.SQRT2,
        distance[i + w - 1] + Math.SQRT2,
      ));
      const weight = r * (1 - 0.55 * Math.hypot(x / w - 0.5, y / h - 0.5));
      if (weight > score) {
        best = i;
        score = weight;
      }
    }
  const radius = distance[best],
    x = best % w,
    y = Math.floor(best / w);
  if (radius < Math.max(5, Math.min(w, h) * 0.065)) return null;
  // Principal axis of the local region, relative to a vertical design.
  let xx = 0,
    yy = 0,
    xy = 0;
  const reach = radius * 3.2;
  for (let i = 0; i < distance.length; i++) {
    const dx = (i % w) - x,
      dy = Math.floor(i / w) - y;
    if (!distance[i] || Math.hypot(dx, dy) > reach) continue;
    xx += dx * dx;
    yy += dy * dy;
    xy += dx * dy;
  }
  const elongated = Math.hypot(yy - xx, 2 * xy) > 0.16 * (xx + yy);
  const angle = elongated
    ? Math.round((Math.atan2(-2 * xy, yy - xx) * 90) / Math.PI)
    : 0;
  return { x, y, radius, angle };
}

import { inside, type Point, type Surface } from "./surface";

type Slice = { left: number; right: number };
// Walk from the widest skin area toward both ends. Follow the centre of
// each connected cross-section so the sleeve can bend along the arm.
export function armProfile(fit: Surface) {
  const theta = (fit.angle * Math.PI) / 180,
    c = Math.cos(theta),
    sn = Math.sin(theta);
  const row = (y: number, previous: number): Slice | null => {
    const at = (x: number) =>
      inside(fit, {
        x: fit.x + (x * c - y * sn) / fit.scale,
        y: fit.y + (x * sn + y * c) / fit.scale,
      });
    let left = Math.round(previous),
      right = left;
    if (!at(left)) return null;
    while (at(left - 1)) left--;
    while (at(right + 1)) right++;
    if (right - left < 3) return null;
    return { left: left - 0.5, right: right + 0.5 };
  };
  const middle = row(0, 0);
  if (!middle) return null;
  function walk(direction: number, first: Slice) {
    const slices: Slice[] = [];
    let last = first;
    for (let n = 1; n < fit.w + fit.h; n++) {
      const slice = row(direction * n, (last.left + last.right) / 2);
      if (!slice) break;
      slices.push(slice);
      last = slice;
    }
    return slices;
  }
  const top = walk(-1, middle);
  const rows = [...top.reverse(), middle, ...walk(1, middle)];
  const smooth = rows.map((_, index) => {
    const segment = rows.slice(Math.max(0, index - 2), index + 3);
    const mean = (key: keyof Slice) =>
      segment.reduce((sum, s) => sum + s[key], 0) / segment.length;
    return { left: mean("left"), right: mean("right") };
  });
  return { rows: smooth, origin: top.length, theta };
}

const textures = new WeakMap<HTMLCanvasElement, Uint8ClampedArray>();
export function sleeve(
  ctx: CanvasRenderingContext2D,
  ink: HTMLCanvasElement,
  fit: Surface,
  anchor: Point,
  size: number,
  angle: number,
  patch: HTMLCanvasElement,
  limit: number,
) {
  const profile = armProfile(fit);
  if (!profile) return;
  const { rows, origin, theta } = profile;
  const left = Math.min(...rows.map((r) => r.left)),
    right = Math.max(...rows.map((r) => r.right));
  const scale = Math.min(
    1 / fit.scale,
    limit / Math.max(right - left, rows.length),
  );
  const width = Math.ceil((right - left) * scale),
    height = Math.ceil(rows.length * scale);
  if (patch.width !== width || patch.height !== height) {
    patch.width = width;
    patch.height = height;
  }
  const pc = patch.getContext("2d")!;
  let texture = textures.get(ink);
  if (!texture) {
    texture = ink
      .getContext("2d")!
      .getImageData(0, 0, ink.width, ink.height).data;
    textures.set(ink, texture);
  }
  const pixels = pc.createImageData(width, height);
  const dx = (anchor.x - fit.x) * fit.scale,
    dy = (anchor.y - fit.y) * fit.scale;
  const sx =
    (dx * Math.cos(theta) + dy * Math.sin(theta)) /
    (fit.radius * fit.scale * 2.5);
  const sy = (-dx * Math.sin(theta) + dy * Math.cos(theta)) / rows.length;
  const rotation = (angle * Math.PI) / 180,
    c = Math.cos(rotation),
    sn = Math.sin(rotation),
    zoom = size / 100;
  const aspect = ink.width / ink.height;
  for (let y = 0; y < height; y++) {
    const t = Math.min(rows.length - 1, y / scale),
      i = Math.floor(t),
      a = rows[i],
      b = rows[Math.min(i + 1, rows.length - 1)];
    const l = a.left + (b.left - a.left) * (t - i),
      r = a.right + (b.right - a.right) * (t - i);
    const v = (t / rows.length - 0.5 - sy) / zoom;
    for (
      let x = Math.max(0, Math.ceil((l - left) * scale));
      x < Math.min(width, (r - left) * scale);
      x++
    ) {
      const u = ((x / scale + left - l) * 2) / (r - l) - 1;
      const arc =
        (Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI - sx) / zoom;
      const tx = Math.floor((0.5 + c * arc + (sn * v) / aspect) * ink.width);
      const ty = Math.floor((0.5 + c * v - sn * arc * aspect) * ink.height);
      if (tx < 0 || tx >= ink.width || ty < 0 || ty >= ink.height) continue;
      const from = (ty * ink.width + tx) * 4,
        to = (y * width + x) * 4;
      for (let k = 0; k < 3; k++) pixels.data[to + k] = texture[from + k];
      pixels.data[to + 3] =
        texture[from + 3] *
        (0.61 + 0.26 * Math.sqrt(Math.max(0, 1 - u * u))) *
        Math.min(1, (1 - Math.abs(u)) * 14);
    }
  }
  pc.putImageData(pixels, 0, 0);
  ctx.save();
  ctx.clip(fit.outline);
  ctx.translate(fit.x, fit.y);
  ctx.rotate(theta);
  ctx.globalCompositeOperation = "multiply";
  ctx.scale(1 / fit.scale, 1 / fit.scale);
  ctx.drawImage(patch, left, -origin - 0.5, right - left, rows.length);
  ctx.restore();
}

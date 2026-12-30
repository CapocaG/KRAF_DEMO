type Photo = HTMLCanvasElement;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
type Row = { left: number; right: number };
export type Source = {
  data: Uint8ClampedArray;
  width: number;
  height: number;
  rows: Row[];
  start: number;
  end: number;
  long: boolean;
};

// Find textured areas with a mix of light skin, coloured ink and dark strokes.
// Unlike the live skin detector this also retains dense blackwork.
export function analyse(image: Photo): Source {
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 900 / Math.max(image.width, image.height));
  const w = (canvas.width = Math.max(1, Math.round(image.width * scale)));
  const h = (canvas.height = Math.max(1, Math.round(image.height * scale)));
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(image, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const step = Math.max(5, Math.round(Math.min(w, h) / 44));
  const cols = Math.ceil(w / step),
    n = Math.ceil(h / step);
  const weight = new Float32Array(cols * n);
  for (let y = 1; y < h; y++)
    for (let x = 1; x < w; x++) {
      const i = 4 * (y * w + x);
      const d =
        Math.abs(data[i] - data[i - 4]) + Math.abs(data[i] - data[i - 4 * w]);
      const e =
        Math.abs(data[i + 1] - data[i - 3]) +
        Math.abs(data[i + 1] - data[i + 1 - 4 * w]);
      weight[Math.floor(y / step) * cols + Math.floor(x / step)] +=
        Math.min(80, Math.max(0, (d + e) / 2 - 8)) / (step * step);
    }
  const peak = weight.reduce((a, b) => Math.max(a, b), 0);
  if (peak < 2)
    throw Error("No se distinguen trazos. Prueba una foto más nítida.");
  const cutoff = Math.max(1.4, peak * 0.105);
  const spans: Row[] = [];
  const block = Array.from({ length: n }, (_, y) => {
    let high = 0,
      chosen = { left: w, right: 0 };
    for (let x = 0; x < cols; x++) {
      if (weight[y * cols + x] < cutoff) continue;
      const left = x;
      let right = x,
        score = 0;
      while (x < cols && x - right <= 3) {
        const energy = weight[y * cols + x];
        if (energy >= cutoff) {
          score += energy;
          right = x;
        }
        x++;
      }
      x--;
      if (score > high) {
        high = score;
        chosen = { left: left * step, right: Math.min(w, (right + 1) * step) };
      }
    }
    return chosen;
  });
  const valid = block
    .map((r, i) => (r.right - r.left >= step * 2 ? i : -1))
    .filter((i) => i >= 0);
  if (!valid.length)
    throw Error("Acerca la cámara al tatuaje y vuelve a intentarlo.");
  const start = valid[0] * step,
    end = Math.min(h, (valid.at(-1)! + 1) * step);
  for (let y = 0; y < h; y++) {
    const offset = y / step - 0.5;
    const near = valid.filter((j) => Math.abs(j - offset) < 5);
    if (!near.length) {
      spans.push({ left: 0, right: w });
      continue;
    }
    const avg = (key: keyof Row) => {
      let sum = 0,
        total = 0;
      for (const j of near) {
        const k = 5 - Math.abs(j - offset);
        sum += block[j][key] * k;
        total += k;
      }
      return sum / total;
    };
    spans.push({ left: avg("left"), right: avg("right") });
  }
  const typical = valid
    .map((j) => block[j].right - block[j].left)
    .sort((a, b) => a - b)[Math.floor(valid.length / 2)];
  return {
    data,
    width: w,
    height: h,
    rows: spans,
    start,
    end,
    long: (end - start) / typical > 3.2 && typical / w < 0.5,
  };
}

// Estimate the uninked colour per horizontal band using its brightest
// warm pixels. Subtract skin as a multiplicative tint to retain coloured ink.
export function extract(
  source: Source,
  strength: number,
  wrap: boolean,
  trim: number,
) {
  const { data, width: w, rows, start, end } = source;
  const left = Math.max(
    0,
    Math.floor(Math.min(...rows.slice(start, end).map((r) => r.left))),
  );
  const right = Math.min(
    w,
    Math.ceil(Math.max(...rows.slice(start, end).map((r) => r.right))),
  );
  const canvas = document.createElement("canvas");
  const width = (canvas.width = wrap
    ? Math.max(64, Math.round((end - start) * 0.42))
    : right - left);
  const height = (canvas.height = end - start);
  const ctx = canvas.getContext("2d")!,
    pixels = ctx.createImageData(width, height),
    out = pixels.data;
  for (let y = start; y < end; y++) {
    const row = rows[y],
      mid = (row.left + row.right) / 2,
      half = (row.right - row.left) * (0.5 - trim / 100);
    const samples: number[] = [];
    for (let j = Math.max(start, y - 18); j < Math.min(end, y + 18); j += 3) {
      for (let x = Math.floor(rows[j].left); x < rows[j].right; x += 3) {
        const i = 4 * (j * w + x);
        if (
          data[i] > data[i + 2] &&
          data[i + 1] > data[i] * 0.52 &&
          data[i + 1] >= data[i + 2] * 0.88
        )
          samples.push(i);
      }
    }
    samples.sort((a, b) => data[b] - data[a]);
    const band = samples.slice(
      0,
      Math.max(3, Math.floor(samples.length * 0.16)),
    );
    const tone = [0, 1, 2].map((k) =>
      band.length
        ? Math.max(24, band.reduce((v, i) => v + data[i + k], 0) / band.length)
        : [218, 180, 157][k],
    );
    for (let col = 0; col < width; col++) {
      const x = wrap
        ? mid + half * Math.sin(((col + 0.5) / width - 0.5) * Math.PI)
        : left + col;
      const edge = clamp((half - Math.abs(x - mid)) / (half * 0.095));
      if (!edge || x < 0 || x >= w) continue;
      const i = 4 * (y * w + Math.floor(x)),
        o = 4 * ((y - start) * width + col);
      const red = data[i] / tone[0],
        green = data[i + 1] / tone[1],
        blue = data[i + 2] / tone[2];
      const contrast = Math.max(0, 1 - red, red - green - 0.09);
      // Suppress very dark clothing entering the perimeter from the background.
      const perimeter = Math.abs(x - mid) / half;
      const background =
        clamp((perimeter - 0.45) * 2.5) *
        clamp((43 - Math.max(data[i], data[i + 1], data[i + 2])) / 28);
      const density =
        clamp((contrast - strength / 100) * 5) *
        edge *
        (1 - background) *
        clamp(Math.min(y - start, end - y) / 5);
      if (density <= 0) continue;
      out[o] = 255 * clamp(red);
      out[o + 1] = 255 * clamp(green);
      out[o + 2] = 255 * clamp(blue);
      out[o + 3] = 255 * density;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}

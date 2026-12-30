import { ImageSegmenter } from "@mediapipe/tasks-vision";
import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";
import { fitRegion } from "./fitRegion";

let engine: Promise<ImageSegmenter> | undefined;
function segmenter() {
  return (engine ??= ImageSegmenter.createFromOptions(
    { wasmLoaderPath, wasmBinaryPath },
    {
      baseOptions: { modelAssetPath: "/skin.tflite" },
      runningMode: "IMAGE",
      outputConfidenceMasks: true,
    },
  ).catch((e) => {
    engine = undefined;
    throw e;
  }));
}

export async function detectSkin(photo: HTMLCanvasElement, gray?: Uint8Array) {
  const sample = document.createElement("canvas");
  const scale = 256 / Math.max(photo.width, photo.height);
  const w = (sample.width = Math.max(1, Math.round(photo.width * scale)));
  const h = (sample.height = Math.max(1, Math.round(photo.height * scale)));
  const context = sample.getContext("2d")!;
  context.drawImage(photo, 0, 0, w, h);
  if (gray) {
    const pixels = context.getImageData(0, 0, w, h).data;
    for (let i = 0; i < w * h; i++)
      gray[i] = (pixels[4 * i] + 2 * pixels[4 * i + 1] + pixels[4 * i + 2]) / 4;
  }
  const mask = new Uint8Array(w * h);
  try {
    const detector = await segmenter();
    detector.segment(sample, (result) => {
      // Selfie Multiclass 256: class 2 is exposed body skin, excluding the face.
      const body = result.confidenceMasks?.[2]?.getAsFloat32Array();
      if (body)
        for (let i = 0; i < body.length; i++) mask[i] = Number(body[i] > 0.5);
    });
  } catch (error) {
    if (gray) throw error;
    console.warn("Detector de piel no disponible", error);
  }
  let region = fitRegion(mask, w, h);
  if (gray && !region) return null;
  const estimated = !region;
  if (!region) {
    // Isolated close-ups can lack the full-person context. Estimate the
    // largest continuous warm region and label this result as approximate.
    const pixels = context.getImageData(0, 0, w, h).data;
    for (let i = 0; i < mask.length; i++) {
      const r = pixels[i * 4],
        g = pixels[i * 4 + 1],
        b = pixels[i * 4 + 2];
      mask[i] = Number(
        pixels[i * 4 + 3] > 200 &&
          r > 30 &&
          r > b * 1.05 &&
          r >= g &&
          g >= b * 0.88 &&
          g > r * 0.46 &&
          r - b > 6,
      );
    }
    region = fitRegion(mask, w, h);
  }
  if (!region) return null;
  const { x, y, radius, angle } = region;
  // Reuse the silhouette on every redraw without running inference again.
  const outline = new Path2D();
  for (let row = 0; row < h; row++) {
    let start = -1;
    for (let col = 0; col <= w; col++) {
      const inside = col < w && mask[row * w + col];
      if (inside && start < 0) start = col;
      if (!inside && start >= 0) {
        outline.rect(
          start / scale,
          row / scale,
          (col - start) / scale,
          1 / scale,
        );
        start = -1;
      }
    }
  }
  return {
    outline,
    mask,
    w,
    h,
    scale,
    x: (x + 0.5) / scale,
    y: (y + 0.5) / scale,
    radius: radius / scale,
    angle,
    estimated,
  };
}

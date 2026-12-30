import { inside, project, type Point, type Surface } from "./surface";
import { sleeve } from "./sleeve";

export const manga = "/manga-japonesa.webp";
export const initial = { size: 100, angle: 0 };
export type Layer = {
  id: number;
  design: string;
  ink?: HTMLCanvasElement;
  pose: typeof initial;
  offset: Point;
  sleeve: boolean;
};

export function layer(id: number, design: string): Layer {
  return {
    id,
    design,
    pose: initial,
    offset: { x: 0, y: 0 },
    sleeve: design === manga,
  };
}
export function offsetOf(p: Point, fit: Surface, base: Point) {
  const angle = (fit.angle * Math.PI) / 180;
  const x = (p.x - base.x) / fit.radius,
    y = (p.y - base.y) / fit.radius;
  return {
    x: x * Math.cos(angle) + y * Math.sin(angle),
    y: y * Math.cos(angle) - x * Math.sin(angle),
  };
}
export function locate(item: Layer, fit: Surface, base: Point) {
  const { x, y } = item.offset,
    angle = (fit.angle * Math.PI) / 180;
  const p = {
    x: base.x + fit.radius * (x * Math.cos(angle) - y * Math.sin(angle)),
    y: base.y + fit.radius * (x * Math.sin(angle) + y * Math.cos(angle)),
  };
  return inside(fit, p) ? p : base;
}
export function nextOffset(layers: Layer[], fit?: Surface, base?: Point) {
  const choices = [-1.7, 1.7, -3, 3, -1.1, 1.1, -0.6, 0.6, -0.3, 0.3];
  for (const y of choices) {
    const offset = { x: 0, y };
    if (layers.some((l) => Math.abs(l.offset.y - y) < 0.25)) continue;
    if (!fit || !base || locate({ ...layers[0], offset }, fit, base) !== base)
      return offset;
  }
  return { x: 0, y: 0 };
}
export function paint(
  ctx: CanvasRenderingContext2D,
  layers: Layer[],
  fit: Surface,
  base: Point,
  patch: HTMLCanvasElement,
  limit: number,
) {
  for (const item of layers) {
    if (!item.ink) continue;
    const draw = item.sleeve ? sleeve : project;
    draw(
      ctx,
      item.ink,
      fit,
      locate(item, fit, base),
      item.pose.size,
      item.pose.angle,
      patch,
      limit,
    );
  }
}

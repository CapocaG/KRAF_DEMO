import { it, expect } from "vitest";
import { layer, offsetOf, locate, manga, nextOffset } from "./layers";
import { armProfile } from "./sleeve";
import type { Surface } from "./surface";
const fit: Surface = {
  w: 80,
  h: 100,
  scale: 1,
  x: 40,
  y: 50,
  radius: 12,
  angle: 0,
  mask: Uint8Array.from({ length: 8000 }, (_, i) =>
    Number(Math.abs((i % 80) - 40) < 9 + i / 800),
  ),
  estimated: false,
  outline: {} as Path2D,
};
it("cubre desde el inicio hasta el final del brazo visible y respeta su anchura", () => {
  const profile = armProfile(fit)!;
  expect(profile.rows).toHaveLength(100);
  expect(profile.rows[0].right).toBeLessThan(profile.rows[99].right);
  expect(layer(1, manga).sleeve).toBe(true);
});
it("conserva cada posición en las coordenadas del brazo al girar", () => {
  const tilted = { ...fit, angle: 30 };
  const item = layer(1, "tinta");
  item.offset = offsetOf({ x: 41, y: 38 }, tilted, tilted);
  const p = locate(item, tilted, tilted);
  expect(p.x).toBeCloseTo(41);
  expect(p.y).toBeCloseTo(38);
  const second = nextOffset([item], fit, fit);
  expect(second.y).not.toBeCloseTo(item.offset.y);
});

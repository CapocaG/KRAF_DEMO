import { it, expect } from "vitest";
import { fitRegion } from "./fitRegion";
function region(inside: (x: number, y: number) => boolean) {
  return fitRegion(
    Uint8Array.from({ length: 10000 }, (_, i) =>
      Number(inside(i % 100, Math.floor(i / 100))),
    ),
    100,
    100,
  );
}
it("centra el diseño en una zona vertical desplazada", () => {
  const fit = region((x) => x >= 60 && x <= 88)!;
  expect(fit.x).toBeCloseTo(74);
  expect(fit.angle).toBeCloseTo(0);
  expect(fit.radius).toBeGreaterThan(12);
});
it("sigue la orientación diagonal del brazo", () => {
  expect(region((x, y) => Math.abs(x + y - 100) < 18)!.angle).toBeCloseTo(
    45,
    0,
  );
});
it("descarta fondos vacíos y zonas demasiado pequeñas", () => {
  expect(region(() => false)).toBeNull();
  expect(region((x, y) => x < 6 && y < 6)).toBeNull();
});

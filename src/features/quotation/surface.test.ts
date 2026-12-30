import { expect, it } from "vitest";
import { surfacePoint } from "./surface";
it("proyecta el arco de una sección semicircular y acorta los laterales", () => {
  expect(surfacePoint(0, 100)).toEqual({ arc: 0, normal: 1 });
  expect(surfacePoint(50, 100).arc).toBeCloseTo((100 * Math.PI) / 6);
  expect(surfacePoint(-50, 100).arc).toBeCloseTo((-100 * Math.PI) / 6);
  expect(surfacePoint(100, 100).normal).toBe(0);
  expect(surfacePoint(90, 100).arc - surfacePoint(80, 100).arc).toBeGreaterThan(
    surfacePoint(10, 100).arc,
  );
});

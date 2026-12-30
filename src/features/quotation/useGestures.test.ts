import { it, expect } from "vitest";
import { transformPose } from "./useGestures";
const start = { size: 100, angle: 0 },
  a = { x: 0, y: 0 },
  b = { x: 100, y: 0 };
it("rota y reduce el diseño con dos dedos", () => {
  expect(transformPose(start, a, b, a, { x: 0, y: 60 })).toEqual({
    angle: 90,
    size: 60,
  });
});
it("limita el tamaño y mantiene el giro al cruzar 180 grados", () => {
  expect(
    transformPose({ ...start, angle: 150 }, a, b, a, { x: 0, y: 200 }),
  ).toEqual({ size: 140, angle: -120 });
  expect(transformPose(start, a, b, a, { x: 1, y: 0 }).size).toBe(30);
});

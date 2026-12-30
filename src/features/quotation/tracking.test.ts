import { expect, it } from "vitest";
import { follow, continuousAngle } from "./tracking";
import type { Surface } from "./surface";

const surface = (x: number, angle = 0): Surface => ({
  x,
  y: 50,
  angle,
  radius: 18,
  mask: new Uint8Array(10000).fill(1),
  w: 100,
  h: 100,
  scale: 1,
  estimated: false,
  outline: {} as Path2D,
});
it("evita invertir el dibujo al pasar de un eje de 89° a -89°", () => {
  expect(continuousAngle(89, -89)).toBe(91);
  expect(continuousAngle(-89, 89)).toBe(-91);
});
it("mantiene la posición elegida al trasladar la zona corporal", () => {
  const gray = new Uint8Array(10000);
  const first = follow(null, surface(40), gray);
  first.anchor = { x: 48, y: 62 };
  const next = follow(first, surface(51), gray);
  expect(next.anchor).toEqual({ x: 59, y: 62 });
});
it("sigue la textura aunque la silueta no cambie", () => {
  const gray = Uint8Array.from(
    { length: 10000 },
    (_, i) => (i * 47 + i * i * 13) % 241,
  );
  const shifted = new Uint8Array(10000);
  shifted.set(gray.subarray(0, 9994), 6);
  const first = follow(null, surface(50), gray);
  const next = follow(first, surface(50), shifted);
  expect(next.anchor.x).toBeCloseTo(56.5);
});

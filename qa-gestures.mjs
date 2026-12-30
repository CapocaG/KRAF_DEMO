import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  page.setDefaultTimeout(8000);
  await page.route("http://127.0.0.1:4173/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    return route.fulfill({
      path: "dist" + (path === "/" ? "/index.html" : path),
    });
  });
  await page.goto("http://127.0.0.1:4173");
  const button = (name) => page.getByRole("button", { name, exact: true });
  const dialog = page.getByRole("dialog", { name: "Probador de tatuajes" });
  await button("Probar Koi").tap();
  await dialog.waitFor();
  assert.equal(
    await dialog.locator(".ink-preview").getAttribute("src"),
    "/tinta2.webp",
  );
  assert.equal((await dialog.boundingBox()).height, 844);
  if (await button("Ocultar barras del navegador").count()) {
    await button("Ocultar barras del navegador").click();
    await button("Salir de pantalla completa").click();
  }
  await dialog
    .getByLabel("Subir mi foto")
    .setInputFiles("tests/fixtures/arm.webp");
  const canvas = dialog.locator("canvas");
  await canvas.waitFor({ timeout: 15000 });
  const box = await canvas.boundingBox();
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  const client = await page.context().newCDPSession(page);
  const touch = (type, touchPoints) =>
    client.send("Input.dispatchTouchEvent", { type, touchPoints });
  await touch("touchStart", [
    { x: x - 40, y, id: 1 },
    { x: x + 40, y, id: 2 },
  ]);
  await touch("touchMove", [
    { x: x - 45, y: y - 22, id: 1 },
    { x: x + 51, y: y + 22, id: 2 },
  ]);
  await touch("touchEnd", []);
  await page.waitForTimeout(300);
  const size = Number(
    await dialog.getByRole("slider", { name: "Tamaño" }).inputValue(),
  );
  const angle = Number(
    await dialog.getByRole("slider", { name: "Rotación" }).inputValue(),
  );
  console.log({ size, angle });
  assert.ok(size > 120 && angle > 15);
  await page.screenshot({ path: "qa-gestures.png" });

  const pixels = () => canvas.evaluate((el) => el.toDataURL());
  const one = await pixels();
  await button("Añadir tatuaje").tap();
  await dialog.getByRole("button", { name: "Probar León" }).tap();
  await page.waitForFunction(
    () => !document.querySelector(".try-on .try-tools button[disabled]"),
  );
  await page.waitForTimeout(300);
  const two = await pixels();
  assert.notEqual(two === one, true);
  await button("Editar tatuaje 1").tap();
  assert.equal(
    Number(await dialog.getByRole("slider", { name: "Tamaño" }).inputValue()),
    size,
  );
  await page.screenshot({ path: "qa-two.png" });
  await button("Editar tatuaje 2").tap();
  await button("Quitar tatuaje seleccionado").tap();
  await page.waitForTimeout(200);
  assert.ok(one === (await pixels()));
  await button("Manga japonesa").tap();
  await page.waitForTimeout(500);
  assert.ok(one !== (await pixels()));
  await page.screenshot({ path: "qa-sleeve.png" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForTimeout(350);
  await page.screenshot({ path: "qa-sleeve-wide.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await dialog.getByRole("button", { name: "Probar León" }).tap();
  assert.equal(await dialog.locator("canvas").count(), 1);
  await button("Cerrar").tap();
  await button("Ampliar David").tap();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Probar en foto o cámara" })
    .tap();
  await dialog.waitFor();
  assert.equal(
    await dialog.locator(".ink-preview").getAttribute("src"),
    "/tinta0.webp",
  );
  await dialog.getByRole("button", { name: "Cerrar" }).tap();
  await page.getByRole("dialog", { name: "David" }).waitFor();
  console.log(
    "Acceso directo, gestos, cambio de diseño y regreso a la galería correctos",
  );
} finally {
  await browser.close();
}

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

  const picker = dialog.getByLabel("Extraer de otra foto");
  const review = page.getByRole("dialog", { name: "Revisar diseño extraído" });
  await picker.setInputFiles(process.argv[2] || "public/foto5.webp");
  await review.waitFor();
  await page.waitForTimeout(450);
  await page.screenshot({ path: "qa-proof.png" });
  const original = await canvas.evaluate((el) => el.toDataURL());
  assert.ok(
    await review.locator("canvas").evaluate((el) => {
      const d = el
        .getContext("2d")
        .getImageData(0, 0, el.width, el.height).data;
      return (
        d.some((v, i) => i % 4 === 3 && v > 100) &&
        d.some((v, i) => i % 4 === 3 && v === 0)
      );
    }),
  );
  await button("Aplicar al tatuaje seleccionado").click();
  await page.waitForTimeout(350);
  const applied = await canvas.evaluate((el) => el.toDataURL());
  assert.ok(applied !== original);
  await page.screenshot({ path: "qa-extracted.png" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: "qa-extracted-wide.png" });
  await picker.setInputFiles("public/foto5.webp");
  await review.waitFor();
  await page.waitForTimeout(350);
  await page.screenshot({ path: "qa-second.png" });
  assert.equal(await review.getByRole("checkbox").isChecked(), false);
  await button("Cancelar").click();
  assert.ok((await canvas.evaluate((el) => el.toDataURL())) === applied);
  console.log("Extracción, transparencia, aplicación y cancelación correctas");
} finally {
  await browser.close();
}

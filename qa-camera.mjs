import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  page.setDefaultTimeout(12000);
  page.on("pageerror", (e) => console.error(e));
  await page.route("http://127.0.0.1:4173/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    return route.fulfill({
      path: "dist" + (path === "/" ? "/index.html" : path),
    });
  });
  await page.goto("http://127.0.0.1:4173");
  await page.evaluate(
    async (src) => {
      const arm = new Image();
      arm.src = src;
      await arm.decode();
      const scene = document.createElement("canvas");
      scene.width = 360;
      scene.height = 480;
      const ctx = scene.getContext("2d");
      window.scene = scene;
      window.streams = [];
      window.rejectCamera = true;
      window.shift = 0;
      window.blank = false;
      setInterval(() => {
        ctx.fillStyle = "#666";
        ctx.fillRect(0, 0, 360, 480);
        if (!window.blank) ctx.drawImage(arm, window.shift, 0, 360, 480);
      }, 40);
      navigator.mediaDevices.getUserMedia = async (options) => {
        if (window.rejectCamera)
          throw new DOMException("Denied", "NotAllowedError");
        if (options.audio !== false) throw Error("Audio requested");
        const stream = scene.captureStream(24);
        window.streams.push(stream);
        return stream;
      };
    },
    "data:image/webp;base64," +
      readFileSync("tests/fixtures/arm.webp").toString("base64"),
  );
  const button = (name) => page.getByRole("button", { name, exact: true });
  await button("Probar en foto o cámara").click();
  await button("Activar cámara").click();
  await page.getByText(/Permite el acceso/).waitFor();
  await page.evaluate(() => (window.rejectCamera = false));
  await button("Activar cámara").click();
  const live = page.getByText(/Seguimiento en vivo/);
  await live.waitFor();
  assert.equal(await page.getByRole("dialog").getByRole("slider").count(), 2);
  const canvas = page.locator(".try-on canvas");

  const rect = await canvas.boundingBox();
  await canvas.tap({
    position: { x: rect.width * 0.52, y: rect.height * 0.46 },
  });
  await page.waitForTimeout(450);
  const inkCenter = () =>
    canvas.evaluate((el) => {
      const base = window.scene
        .getContext("2d")
        .getImageData(0, 0, 360, 480).data;
      const output = el.getContext("2d").getImageData(0, 0, 360, 480).data;
      let x = 0,
        count = 0;
      for (let i = 0; i < base.length; i += 4)
        if (base[i] - output[i] > 45) {
          x += (i / 4) % 360;
          count++;
        }
      return count > 100 ? x / count : 0;
    });
  const initial = await inkCenter();
  assert.ok(initial > 100 && initial < 280);

  await page.locator("dialog").screenshot({ path: "qa-camera.png" });
  await page.evaluate(() => (window.shift = 30));
  await page.waitForTimeout(1000);
  const delta = (await inkCenter()) - initial;
  console.log("Desplazamiento de tinta en píxeles", delta);
  assert.ok(delta > 15 && delta < 45);
  await live.waitFor();
  const saved = page.waitForEvent("download");
  await button("Capturar").click();
  await saved;
  await page.evaluate(() => (window.blank = true));
  await page
    .getByText("Encuadra una sola zona de piel con buena luz.", { exact: true })
    .waitFor();
  assert.ok(await button("Capturar").isDisabled());
  await page.evaluate(() => (window.blank = false));
  await live.waitFor();
  await button("Cambiar cámara").click();
  await page.waitForFunction(() => window.streams.length === 2);
  await live.waitFor();
  await button("Apagar").click();
  await page.waitForFunction(() => window.streams.every((s) => !s.active));
  await button("Activar cámara").click();
  await live.waitFor();
  await button("Cerrar").click();
  await page.waitForFunction(
    () => window.streams.length === 3 && window.streams.every((s) => !s.active),
  );
  console.log(
    "Cámara simulada: permiso denegado, seguimiento, captura, pérdida, recuperación, cambio y apagado correctos",
  );
} finally {
  await browser.close();
}

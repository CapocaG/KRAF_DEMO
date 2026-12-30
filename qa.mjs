import { chromium } from "playwright-core";
import sharp from "sharp";
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.error(m.text());
  });
  await page.route("http://127.0.0.1:4173/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    return route.fulfill({
      path: "dist" + (path === "/" ? "/index.html" : path),
    });
  });
  await page.goto("http://127.0.0.1:4173");
  await page.waitForSelector("form", { timeout: 6000 });
  for (const width of [1440, 320, 360, 375, 390, 430, 768, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: width > 900 ? 960 : 820 });
    await page.waitForTimeout(width === 1440 ? 1750 : 360);
    console.log(
      width,
      await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.querySelector("header").scrollWidth,
        document.querySelector("form").scrollWidth,
      ]),
    );
    if ([1440, 390, 768].includes(width))
      await sharp(await page.screenshot())
        .resize(Math.min(width, 790))
        .png()
        .toFile("qa-" + width + ".png");
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForTimeout(400);
  await page.locator('.desktop a[href="#portafolio"]').click();
  await page.waitForTimeout(1600);
  await page.locator("#portafolio").screenshot({ path: "qa-portfolio.png" });
  await page.getByLabel("Foto siguiente").click();
  await page.waitForTimeout(1200);
  if ((await page.locator(".film").evaluate((el) => el.scrollLeft)) < 10)
    throw Error("La película no avanzó");
  await page.getByLabel("Filtrar portafolio").selectOption("Realismo");
  await page.getByLabel("Filtrar portafolio").selectOption("Todos");

  await page.locator('.desktop a[href="#cotizador"]').click();
  await page.waitForTimeout(1800);
  if (
    Math.abs(
      (await page
        .locator("#cotizador")
        .evaluate((el) => el.getBoundingClientRect().top)) - 65,
    ) > 5
  )
    throw Error("El cotizador no quedó alineado bajo la navegación");
  await sharp(await page.screenshot())
    .resize(790)
    .png()
    .toFile("qa-form.png");
  await page.evaluate(() => scrollTo(0, 0));
  await page.setViewportSize({ width: 390, height: 810 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  page.setDefaultTimeout(4000);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.locator("#portafolio").screenshot({ path: "qa-roll.png" });
  await click("Ver favoritos");
  await page.getByText("Explorar todas las obras").click();
  await click("Favorito David");
  await click("Ver favoritos");
  if ((await page.locator(".film article").count()) !== 1)
    throw Error("Favoritos no se filtró");
  await click("Favorito David");
  await page.getByText("Explorar todas las obras").click();
  await click("Menú");
  await page.locator('.mobile a[href="#cotizador"]').click();
  await page.waitForTimeout(350);
  await sharp(await page.screenshot({ fullPage: true }))
    .resize(255)
    .png()
    .toFile("qa-total.png");

  await click("Línea fina");
  await click("Probar en foto o cámara");
  await page
    .getByLabel("Subir mi foto")
    .setInputFiles("tests/fixtures/arm.webp");
  const canvas = page.locator(".try-on canvas");
  await canvas.waitFor({ timeout: 15000 });
  await page.getByLabel("Subir mi diseño").setInputFiles("public/estilo3.webp");
  await page.getByLabel("Cambiar mi diseño").waitFor();
  const pixels = () => canvas.evaluate((el) => el.toDataURL());
  await page.locator("dialog").screenshot({ path: "qa-mobile-try.png" });
  const first = await pixels();
  await canvas.click({ position: { x: 40, y: 60 } });
  await page.waitForTimeout(100);
  if (first !== (await pixels())) throw Error("Se desplazó fuera de la piel");
  const rect = await canvas.boundingBox();
  const x = rect.x + rect.width * 0.4,
    y = rect.y + rect.height * 0.61;
  await page.mouse.click(x, y);
  await page.waitForTimeout(100);
  const placed = await pixels();
  if (placed === first) throw Error("No se colocó el tatuaje");
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 12, y - 14, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(100);
  const moved = await pixels();
  if (moved === placed) throw Error("No funcionó el arrastre");
  await canvas.press("ArrowRight");
  await page.waitForTimeout(100);
  if (moved === (await pixels())) throw Error("No funcionó el teclado");
  await click("Restablecer");
  await page.waitForTimeout(100);
  if (first !== (await pixels()))
    throw Error("No se recuperó el ajuste automático");

  if ((await page.getByRole("slider").count()) !== 2)
    throw Error("Se esperaban solo dos ajustes");
  await page.getByRole("slider", { name: "Tamaño" }).press("ArrowRight");
  await page.waitForTimeout(100);
  if (first === (await pixels())) throw Error("No se ajustó la escala");
  await click("Ver original");
  await page.waitForTimeout(100);
  const original = await pixels();
  await click("Ver tatuaje");
  await page.getByRole("slider", { name: "Rotación" }).press("ArrowRight");
  await page.waitForTimeout(100);
  if (original === (await pixels())) throw Error("No se ve el montaje");
  const saved = page.waitForEvent("download");
  await click("Guardar foto");
  await saved;
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForTimeout(300);
  await page.locator("dialog").screenshot({ path: "qa-try.png" });
  await click("Cerrar");
  await page.setViewportSize({ width: 390, height: 810 });
  await click("Probar en foto o cámara");
  if (await canvas.count()) throw Error("Se conservó la foto");
  await click("Cerrar");

  await click("Siguiente");
  await page.locator("[name=zone]").selectOption("Brazo");
  await page.fill("[name=height]", "12");
  await page.fill("[name=width]", "6");
  await click("Siguiente");
  await page.getByText("A color", { exact: true }).click();
  await page.fill("textarea", "Flor");
  await click("Siguiente");
  await click("Solicitar cotización por WhatsApp");
  console.log(await page.locator("dialog").innerText());
  await page.keyboard.press("Escape");
  await click("Ampliar David");
  await click("Solicitar un diseño similar");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await click("Kraf Assistant");
  await click("Consultar horarios");
  await page.getByText("El horario está por confirmar.").waitFor();
  console.log("OK");
} finally {
  await browser.close();
}

// @vitest-environment jsdom
import { it, expect, vi, afterEach, beforeAll } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { Footer, Nav } from "./components/layout/Nav";
import { Portfolio, useLikes } from "./features/portfolio/Portfolio";
import Quote from "./features/quotation/Quote";
import { Chat } from "./features/chatbot/Chat";
import { Contact } from "./components/shared/Contact";
import { whatsapp } from "./services/contact";
import { steps, fileError, message, empty } from "./validations/quote";
vi.mock("./animations/scroll", () => ({
  filmScroll: () => ({ destroy: () => {} }),
}));
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(cleanup);
const click = (s: string) =>
  fireEvent.click(screen.getByRole("button", { name: s }));
it("abre el menú, enlaza al portafolio y cierra con Escape", () => {
  render(<Nav />);
  click("Menú");
  expect(screen.getAllByText("Portafolio")[1].getAttribute("href")).toBe(
    "#portafolio",
  );
  fireEvent.keyDown(screen.getByLabelText("Menú"), { key: "Escape" });
  expect(screen.getByLabelText("Menú").getAttribute("aria-expanded")).toBe(
    "false",
  );
});
it("filtra y guarda favoritos en el navegador", () => {
  render(<Portfolio />);
  click("Favorito Koi");
  expect(useLikes.getState().ids).toContain(25);
  expect(localStorage.getItem("kraf-favoritos")).toContain("25");
  fireEvent.change(screen.getByLabelText("Filtrar portafolio"), {
    target: { value: "Favoritos" },
  });
  expect(screen.queryByLabelText("Ampliar David")).toBeNull();
  click("Ampliar Koi");
  expect(screen.getByRole("dialog")).toBeTruthy();
  click("Cerrar");
  expect(screen.queryByRole("dialog")).toBeNull();
});
it("rechaza dimensiones y archivos inválidos", () => {
  for (const height of ["0", "-2", "", "abc"])
    expect(
      steps[1].safeParse({ zone: "Brazo", height, width: "1" }).success,
    ).toBe(false);
  expect(
    fileError(new File(["x"], "a.txt", { type: "text/plain" })),
  ).toBeTruthy();
  expect(fileError(new File(["x"], "a.png", { type: "image/png" }))).toBe("");
});
it("valida y conserva el estilo al volver", async () => {
  render(<Quote />);
  click("Siguiente");
  expect(await screen.findByRole("alert")).toBeTruthy();
  click("Línea fina");
  click("Siguiente");
  await screen.findByText("Anterior");
  click("Anterior");
  expect(
    screen
      .getByRole("button", { name: "Línea fina" })
      .getAttribute("aria-pressed"),
  ).toBe("true");
});
it("codifica la idea y distingue el modo sin teléfono", () => {
  const m = message({ ...empty, idea: "Árbol & sol #1" });
  expect(whatsapp(m, "")).toBe("");
  expect(whatsapp(m, "00000000000")).toContain(encodeURIComponent(m));
});
it("abre la vista previa sin enviar", () => {
  render(<Contact />);
  click("Consultar por WhatsApp");
  expect(screen.getByText(/No se envió/)).toBeTruthy();
});
it("responde con un enlace al cotizador", async () => {
  render(<Chat />);
  click("Kraf Assistant");
  click("Cotizar un tatuaje");
  expect(
    (await screen.findByText(/Ir a la sección/)).getAttribute("href"),
  ).toBe("#cotizador");
});

it("enlaza el perfil de TikTok del estudio desde el pie de página", () => {
  render(<Footer />);
  expect(
    screen.getByRole("link", { name: "TikTok" }).getAttribute("href"),
  ).toBe(
    import.meta.env.VITE_TIKTOK_URL ||
      "https://www.tiktok.com/@fk_tattoo29?is_from_webapp=1&sender_device=pc",
  );
});

import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import { useSessionStore } from "@/shared/auth/session.store";
import { resetDb } from "./db";
import { server } from "./server";

// findBy*/waitFor esperan 1 s por defecto. En Docker sobre macOS (volumen montado)
// la primera carga de una ruta lazy tarda más, así que damos margen.
configure({ asyncUtilTimeout: 5000 });

// ---- Polyfills de jsdom que necesitan Radix / shadcn ----
window.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => false,
})) as typeof window.matchMedia;

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

Element.prototype.scrollIntoView ??= () => {};
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.setPointerCapture ??= () => {};
Element.prototype.releasePointerCapture ??= () => {};
URL.createObjectURL ??= () => "blob:test";
URL.revokeObjectURL ??= () => {};

// ---- API simulada (MSW) ----
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));

afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetDb();
  localStorage.clear();
  useSessionStore.setState({ tokens: null, user: null, endReason: null });
});

afterAll(() => server.close());

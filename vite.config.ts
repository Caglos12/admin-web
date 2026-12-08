import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    server: {
      port: 5173,
      // En desarrollo /api se redirige a Laravel: sin CORS y misma URL que en producción
      proxy: {
        "/api": {
          target: env.VITE_API_PROXY_TARGET || "http://localhost:8000",
          changeOrigin: true,
        },
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes("node_modules")) return undefined;
            if (/react-router|react-dom|[\\/]react[\\/]/.test(id))
              return "react";
            if (id.includes("@tanstack")) return "tanstack";
            if (id.includes("radix-ui") || id.includes("@radix-ui"))
              return "radix";
            return undefined;
          },
        },
      },
    },
    test: {
      environment: "jsdom",
      globals: true,
      setupFiles: ["./src/test/setup.ts"],
      css: false,
      restoreMocks: true,
      testTimeout: 15000,
      coverage: {
        include: ["src/**/*.{ts,tsx}"],
        exclude: ["src/shared/ui/**", "src/test/**", "src/main.tsx"],
      },
    },
  };
});

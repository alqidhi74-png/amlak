import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Keep component tests independent of preview ports, routing and discovery.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.tsx"],
    setupFiles: ["./src/test/setup.ts"],
    clearMocks: true,
  },
});

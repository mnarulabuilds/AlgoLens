/// <reference types="vitest/config" />
// Test-only config: the app itself is built by Next.js (see next.config.ts).
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import path from "path"

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      base: path.resolve(__dirname, "./src/base"),
      common: path.resolve(__dirname, "./src/common"),
      dashboard: path.resolve(__dirname, "./src/dashboard"),
      routing: path.resolve(__dirname, "./src/routing"),
      src: path.resolve(__dirname, "./src"),
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    exclude: ["**/node_modules/**", "**/e2e/**"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: ["src/common/**", "src/routing/base/**", "src/dashboard/**"],
      exclude: [
        "src/routing/base/__strict_shims__/**",
        "src/routing/site/**",
        "src/routing/base/routeTypes.ts",
        "src/base/**",
      ],
      thresholds: {
        lines: 85,
        statements: 85,
        branches: 85,
        functions: 85,
      },
    },
  },
})

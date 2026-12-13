import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/Cinema-battle/",
  build: {
    outDir: "dist",
    sourcemap: false
  }
});
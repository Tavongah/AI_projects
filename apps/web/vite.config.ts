import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: { dedupe: ["react", "react-dom"] },
  server: { port: 5174, host: true },
  preview: { port: 4174, host: true },
  build: { outDir: "dist", sourcemap: true }
});

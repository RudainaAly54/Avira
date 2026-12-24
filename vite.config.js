
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
  port: 5173,
  proxy: {
    "/api": {
      target: "https://localhost:7287",
      changeOrigin: true,
      secure: false,
      rewrite: p => p.replace(/^\/api/, "")
    }
  }
},
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/react|react-dom|react-router|scheduler/.test(id)) return "react";
          if (id.includes("axios")) return "http";
        },
      },
    },
  },
});

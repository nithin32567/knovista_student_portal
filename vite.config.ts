// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 3000,
    proxy: {
      // Proxy DynTube API calls to avoid CORS issues in development
      "/api/dyntube": {
        target: "https://api.dyntube.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/dyntube/, ""),
        configure: (proxy, _options) => {
          proxy.on("error", (err, _req, _res) => {
            console.log("DynTube proxy error", err);
          });
          proxy.on("proxyReq", (_proxyReq, req, _res) => {
            console.log("Sending Request to DynTube:", req.method, req.url);
          });
          proxy.on("proxyRes", (proxyRes, req, _res) => {
            console.log(
              "Received Response from DynTube:",
              proxyRes.statusCode,
              req.url
            );
          });
        },
      },
    },
  },
  define: {
    // Ensure environment variables are available
    __DEV__: JSON.stringify(process.env.NODE_ENV === "development"),
  },
  envPrefix: "VITE_",
  build: {
    outDir: "dist",
    sourcemap: true,
  },
});

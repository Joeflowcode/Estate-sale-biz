import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      "/api/geocode": {
        target: "https://geocoding.geo.census.gov",
        changeOrigin: true,
        rewrite: (path) => {
          const url = new URL(path, "http://localhost");
          const q = url.searchParams.get("q") ?? "";
          const params = new URLSearchParams({
            address: q,
            benchmark: "Public_AR_Current",
            vintage: "Current_Current",
            format: "json",
          });
          return `/geocoder/locations/onelineaddress?${params.toString()}`;
        },
      },
    },
  },
});

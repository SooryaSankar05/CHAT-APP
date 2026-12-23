import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // same origin in dev as in prod: cookies just work, no CORS
  server: {
    proxy: {
      "/api": "http://localhost:5001",
      "/socket.io": { target: "http://localhost:5001", ws: true },
    },
  },
})

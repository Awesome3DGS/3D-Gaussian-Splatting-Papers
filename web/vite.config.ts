import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Deployed under https://<user>.github.io/<repo>/ on GitHub Pages; override with VITE_BASE.
const base = process.env.VITE_BASE ?? '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  build: {
    // a single multi-MB data chunk is expected; keep the log quiet
    chunkSizeWarningLimit: 8000,
  },
})

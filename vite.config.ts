import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// Relative base so the built site works under any path, e.g. GitHub Pages' /<repo>/.
export default defineConfig({
  plugins: [react()],
  base: './',
})

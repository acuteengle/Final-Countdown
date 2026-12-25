import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative asset paths work on GitHub project pages at /<repo>/.
  base: './',
  build: {
    outDir: 'docs',
    emptyOutDir: true,
  },
})

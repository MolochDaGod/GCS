import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    outDir: './build',
  },
  resolve: {
    alias: {
      buffer: 'buffer/'
    },
    // CRITICAL: force a single Three.js instance across every chunk + code-split
    // bundle. Without this, the /prefab PREFAB LAB chunk can bundle its own
    // Three, which means the PropertyBinding.sanitizeNodeName override in
    // src/boot/patchThree.js only patches THIS Three, not the one the chunk
    // is calling against — animations silently freeze again.
    dedupe: ['three'],
  },
  optimizeDeps: {
    // Prebundle Three so Vite doesn't duplicate it per code-split chunk at dev time
    include: ['three'],
  }
})

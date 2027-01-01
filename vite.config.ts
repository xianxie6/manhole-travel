import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  server: { port: 5276, strictPort: true, fs: { strict: true } },
  preview: { port: 4276, strictPort: true },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 660,
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (id.includes('node_modules/three/')) return 'three'
          if (id.endsWith('/workwear.json')) return 'wardrobe'
          // The strand and pile shader strings both reference velvetLight at module load.
          // Keep their static dependencies together across normal and worker builds.
          if (
            /\/world\/film\/(bright-eyes|cap-fit|courier-face|details|grips|iron|kitten|cat-face|coat-motion|cat-lids|cat-coat|miners-cap|mole|pile|sculpt|velvet|whiskers)\.js$/.test(
              id
            )
          )
            return 'characters'
          if (id.includes('/world/architecture/') || /\/world\/(kit|wet|skyline|landmarks)\.ts$/.test(id))
            return 'architecture'
          if (/\/world\/film\/(exchange|concourse|portals|daylight|valveRoom|vapour|deck)\.ts$/.test(id))
            return 'exchange'
        }
      }
    }
  }
})

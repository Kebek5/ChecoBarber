import { defineConfig } from 'vitest/config'
import path from 'node:path'

// Pruebas unitarias de dominio, casos de uso e i18n (no levantan Astro ni el API)
export default defineConfig({
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
})

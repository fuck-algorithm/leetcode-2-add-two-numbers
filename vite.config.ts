import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const envPort = Number(process.env.PORT ?? 57285)
const randomPort = 30000 + Math.floor(Math.random() * 35536)
const devPort = Number.isInteger(envPort) && envPort >= 30000 && envPort <= 65535 ? envPort : randomPort

export default defineConfig({
  plugins: [react()],
  base: '/leetcode-2-add-two-numbers/',
  server: {
    port: devPort,
    strictPort: true,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})

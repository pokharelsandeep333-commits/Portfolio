import { resumePlugin } from './tools/resume.js'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { llmsTxtPlugin } from './tools/llmsTxt.js'
import { staticContentPlugin } from './tools/staticContent.js'
import { pagesPlugin } from './tools/pages.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), llmsTxtPlugin(), staticContentPlugin(), pagesPlugin(), resumePlugin()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    // Spawning a worker per test file times out here (60s, "Failed to start
    // forks worker") — the repo lives on a OneDrive-synced path and every
    // worker re-reads node_modules through the sync filter. Serial runs the
    // same 3 files in ~16s, so there is nothing to win from parallelism.
    fileParallelism: false,
  },
  server: {
    proxy: { '/api/chat': 'http://127.0.0.1:3001' },
    watch: {
      // Exclude large media files in public/ from the file watcher.
      // OneDrive locks .mp4/.mov/.webm while syncing, causing EBUSY crashes.
      ignored: [
        '**/public/**/*.mp4',
        '**/public/**/*.webm',
        '**/public/**/*.mov',
        '**/public/**/*.avi',
      ],
    },
  },
})

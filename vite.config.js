import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Satu berkas HTML: bisa dibuka langsung tanpa server.
export default defineConfig({
  base: './',
  plugins: [viteSingleFile()],
  build: { chunkSizeWarningLimit: 3000 },
});

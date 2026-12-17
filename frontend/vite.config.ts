import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  root: __dirname,
  build: {
    outDir: resolve(__dirname, '../src/main/resources/static'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        tasks: resolve(__dirname, 'tasks.html')
      }
    }
  },
  server: {
    proxy: {
      '/todo': 'http://localhost:8080'
    }
  }
});

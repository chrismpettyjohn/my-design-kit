import {defineConfig} from 'vite';
import solid from 'vite-plugin-solid';

export default defineConfig({
  plugins: [solid()],
  build: {
    lib: {entry: 'src/index.ts', formats: ['es'], fileName: () => 'index.js'},
    rollupOptions: {external: [/^solid-js/]},
    emptyOutDir: false,
    sourcemap: true,
  },
});

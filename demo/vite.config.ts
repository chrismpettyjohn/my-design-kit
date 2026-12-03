import {defineConfig} from 'vite';
import solid from 'vite-plugin-solid';
import {drafts, targets} from '../scripts/css';

export default defineConfig({
  root: new URL('.', import.meta.url).pathname,
  base: './',
  plugins: [solid()],
  css: {transformer: 'lightningcss', lightningcss: {targets, drafts}},
  server: {host: 'localhost', port: 5180},
  build: {outDir: 'dist', emptyOutDir: true, cssMinify: 'lightningcss'},
});

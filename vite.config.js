import { defineConfig } from 'vite';
// BASE_PATH is needed only for a GitHub Pages project site, e.g. BASE_PATH=/ps-converter-frontend/
export default defineConfig({ base: process.env.BASE_PATH || '/', server: { port: 5173, strictPort: true }, build: { outDir: 'dist', target: 'es2022', chunkSizeWarningLimit: 1700, rollupOptions: { output: { manualChunks: (id) => (id.includes('plotly') ? 'plotly' : id.includes('/three/') && id.includes('node_modules') ? 'three' : undefined) } } } });

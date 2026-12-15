import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('@tiptap')) return 'tiptap';
          if (id.includes('yjs') || id.includes('y-websocket') || id.includes('y-protocols') || id.includes('lib0')) return 'yjs';
        },
      },
    },
  },
});

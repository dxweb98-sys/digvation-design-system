import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss()],
  server: { port: 4173 },
  // During development, read the design-system source directly so component,
  // token and utility-class edits hot-reload. Production builds still use the
  // published package output.
  resolve:
    command === 'serve'
      ? {
          alias: [
            {
              find: /^@digvation\/ui$/,
              replacement: fileURLToPath(new URL('../../packages/ui/src/index.ts', import.meta.url)),
            },
            {
              find: /^@digvation\/ui\/styles\.css$/,
              replacement: fileURLToPath(new URL('../../packages/ui/src/styles.css', import.meta.url)),
            },
          ],
        }
      : undefined,
}));

import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Local development only: without this, /admin/cms/ would show the public website instead of the editor page.
const editorDevRoute = (): Plugin => ({
  name: 'editor-dev-route',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (req.url && /^\/admin\/cms\/?(\?.*)?$/.test(req.url)) req.url = '/admin/cms/index.html';
      next();
    });
  },
});

// Two pages are built: the public website (index.html) and the Publisher (admin/index.html, served at /admin/).
// The editor form (Sveltia) is a plain file in public/admin/cms/ and is copied as it is.
export default defineConfig({
  plugins: [react(), tailwindcss(), editorDevRoute()],
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        admin: fileURLToPath(new URL('./admin/index.html', import.meta.url)),
      },
    },
  },
});

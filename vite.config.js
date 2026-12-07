import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const page = (path) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  build: {
    target: 'esnext',
    rollupOptions: {
      input: {
        index: page('./index.html'),
        login: page('./login.html'),
        dashboard: page('./pages/dashboard.html'),
        contacts: page('./pages/contacts.html'),
        contactForm: page('./pages/contact-form.html'),
        settings: page('./pages/settings.html'),
      },
    },
  },
});
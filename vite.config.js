import { defineConfig } from 'vite';

export default defineConfig({
  // корневая папка проекта (по умолчанию там где лежит конфиг)
  root: '.',

  // настройки сервера
  server: {
    port: 5173,
    open: true,
  },

  // сборка
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
});

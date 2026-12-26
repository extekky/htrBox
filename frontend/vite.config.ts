import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  // плагины которые использует Vite
  plugins: [react()],
  resolve: {
    // алиасы для импортов — @ означает папку src
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },

  server: {
    // Порт, на котором будет запущен frontend в режиме разработки
    port: 5173,

    // Настройка прокси — перенаправляет запросы на бэкенд
    proxy: {
      // Основной HTTP прокси для всех API запросов
      "/api": {
        target: "http://backend:8000", // адрес бэкенда (имя сервиса в docker-compose)
        changeOrigin: true, // изменяет заголовок Host на target
        rewrite: (path) => path.replace(/^\/api/, ""),
        // secure: false,              // раскомментировать, если бэкенд на self-signed HTTPS
      },
    },
  },
});

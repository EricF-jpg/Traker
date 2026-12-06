import { defineConfig } from "vite";

// base: "./" — относительные пути, поэтому сборка работает на GitHub Pages
// при любом названии репозитория (https://имя.github.io/название-репо/).
export default defineConfig({
  base: "./"
});

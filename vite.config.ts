import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    watch: {
      // Paint.NET can hold its temporary save files open exclusively on Windows.
      ignored: /\.pdnSave$/i,
    },
  },
});

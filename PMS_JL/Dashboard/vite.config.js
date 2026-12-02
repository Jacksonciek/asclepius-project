import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from 'tailwindcss'
import fs from 'fs';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
   plugins: [react()],
   server: {
      https: fs.existsSync(path.resolve(__dirname, 'cert/server.key')) && {
         key: fs.readFileSync(path.resolve(__dirname, 'cert/server.key')),
         cert: fs.readFileSync(path.resolve(__dirname, 'cert/server.crt')),
      },
      http2: true,
      port: 3000, // vite's original: 5173
   },
   base: '/',
   build: {
      sourcemap: false,
   },
   css: {
      postcss: {
         plugins: [tailwindcss()],
      },
   },
})

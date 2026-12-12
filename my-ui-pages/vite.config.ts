import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { readFileSync } from 'fs'
import svgr from 'vite-plugin-svgr'

const libraryPkg = JSON.parse(readFileSync(path.resolve(__dirname, '../package.json'), 'utf-8'))

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  plugins: [tailwindcss(), react(), svgr()],

  // Relative (not '/react-tailwind/') so the same built output works whether
  // it's served from the site root (latest) or copied into /v/<version>/ for
  // an archived snapshot, see deploy.yml. Safe because every page is a file at
  // the top level (button.html), and main.tsx works out the router's base.
  base: './',

  define: {
    __APP_VERSION__: JSON.stringify(libraryPkg.version),
  },

  // Bundled, as Node can't load the library's ES modules by itself.
  ssr: { noExternal: ['@pk-design/react-tailwind'] },
})

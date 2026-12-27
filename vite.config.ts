import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { readFile } from 'node:fs/promises'
import { defineConfig, type Plugin } from 'vite'
import { sayfaHtml } from './scripts/sablon.mjs'
import { SAYFALAR } from './site/src/sayfalar.ts'

/** Geliştirirken bütün adresleri tek şablondan verir; yayında bunu scripts/derle.mjs yapar. */
const sablon: Plugin = {
  name: 'sablon',
  configureServer: (server) => () => {
    server.middlewares.use(async (req, res, next) => {
      const yol = (req.originalUrl ?? '/').split('?')[0]!.slice(1) || 'index.html'
      const giris = Object.entries(SAYFALAR).find(([, s]) => s.dosya === yol)
      if (!giris) return next()
      const html = sayfaHtml(await readFile('site/sablon.html', 'utf8'), ...giris)
      res.setHeader('Content-Type', 'text/html')
      res.end(await server.transformIndexHtml('/sablon.html', html))
    })
  },
}

export default defineConfig({
  root: 'site',
  base: './',
  appType: 'custom',
  plugins: [react(), tailwindcss(), sablon],
  build: { outDir: '../dist', emptyOutDir: true, manifest: true, target: 'es2022', rollupOptions: { input: 'site/sablon.html' } },
  ssr: { noExternal: ['avlu-kit'] },
})

// Siteyi dist/ klasörüne derler: tarayıcı paketi, her sayfanın ön çizilmiş HTML'i ve veri dosyaları.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import { sayfaHtml } from './sablon.mjs'

await build({ logLevel: 'warn' })
await build({ logLevel: 'warn', build: { ssr: 'src/sunucu.tsx', outDir: '../.onbellek', emptyOutDir: true, manifest: false, rollupOptions: { input: undefined } } })
const { SAYFALAR, ciz } = await import(pathToFileURL('.onbellek/sunucu.js').href)
const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'))
const sablon = await readFile('dist/sablon.html', 'utf8')

/** Sayfanın kendi parçası da baştan istenir; yoksa ancak giriş dosyası çalışınca öğrenilir. */
const parcalar = (ad) => {
  const gorulen = new Set()
  const gez = (k) => { if (!gorulen.has(k)) { gorulen.add(k); manifest[k].imports?.forEach(gez) } }
  gez(ad.startsWith('rehber/') ? `src/yazilar/${ad.slice(7)}.tsx` : `src/sayfalar/${ad}.tsx`)
  return [...gorulen].filter((k) => k !== 'sablon.html').map((k) => `./${manifest[k].file}`).filter((f) => !sablon.includes(f))
}

for (const [ad, sayfa] of Object.entries(SAYFALAR)) {
  let html = sayfaHtml(sablon, ad, sayfa)
  html = html.replace('</head>', `${parcalar(ad).map((f) => `<link rel="modulepreload" crossorigin href="${f}">`).join('')}</head>`)
  if (sayfa.dosya.includes('/')) html = html.replaceAll('"./assets/', '"../assets/')
  html = html.replace('<div id="kok">', (m) => m + ciz(ad))
  await mkdir(dirname(`dist/${sayfa.dosya}`), { recursive: true })
  await writeFile(`dist/${sayfa.dosya}`, html)
}
await cp('site/data', 'dist/data', { recursive: true })
await Promise.all([rm('dist/sablon.html'), rm('dist/.vite', { recursive: true })])
console.log(`${Object.keys(SAYFALAR).length} sayfa dist/ klasöründe`)

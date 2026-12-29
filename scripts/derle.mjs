// Siteyi dist/ klasörüne derler: tarayıcı paketi, her sayfanın ön çizilmiş HTML'i ve veri dosyaları.
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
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

/** Türkçe metin iki dosyadan okunur (ş, ğ ve İ ikincide). CSS'i beklemeden istenir; yazı geç gelip satırları oynatmasın. */
const fontlar = (await readdir('dist/assets')).filter((f) => /^archivo-latin(-ext)?-wdth-normal-.*\.woff2$/.test(f))
if (fontlar.length !== 2) throw new Error(`Önden istenecek 2 font bekleniyordu, ${fontlar.length} bulundu`)
const fontIstekleri = fontlar.map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="./assets/${f}">`).join('')

for (const [ad, sayfa] of Object.entries(SAYFALAR)) {
  let html = sayfaHtml(sablon, ad, sayfa)
  html = html.replace('</head>', `${fontIstekleri}${parcalar(ad).map((f) => `<link rel="modulepreload" crossorigin href="${f}">`).join('')}</head>`)
  if (sayfa.dosya.includes('/')) html = html.replaceAll('"./assets/', '"../assets/')
  html = html.replace('<div id="kok">', (m) => m + ciz(ad))
  await mkdir(dirname(`dist/${sayfa.dosya}`), { recursive: true })
  await writeFile(`dist/${sayfa.dosya}`, html)
}
await cp('site/data', 'dist/data', { recursive: true })
await Promise.all([rm('dist/sablon.html'), rm('dist/.vite', { recursive: true })])
console.log(`${Object.keys(SAYFALAR).length} sayfa dist/ klasöründe`)

// dist/ klasörünü GitHub Pages gibi düz dosya olarak sunar (testler ve yerel önizleme): node scripts/sun.mjs
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' }
createServer(async (req, res) => {
  const yol = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname))
  try {
    const f = join('dist', yol.endsWith('/') ? yol + 'index.html' : yol)
    const govde = await readFile(f)
    res.writeHead(200, { 'Content-Type': TUR[extname(f)] ?? 'application/octet-stream' }).end(govde)
  } catch { res.writeHead(404).end('Bulunamadı') }
}).listen(4180, () => console.log('http://localhost:4180'))

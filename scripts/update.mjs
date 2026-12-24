// Satıcı sayfalarından fiyat okur, geçmişe yazar ve fırsatları çıkarır. Bağımlılık yok (Node 20+).
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const D = process.env.DATA_DIR || 'site/data', C = process.env.CONFIG_DIR || 'config';
const read = async (f, d) => { try { return JSON.parse(await readFile(f, 'utf8')); } catch (e) { if (d === undefined || e instanceof SyntaxError) throw e; return d; } };
const save = (f, v) => writeFile(f, JSON.stringify(v, null, 1) + '\n');
const wait = ms => new Promise(r => setTimeout(r, ms));
const UA = 'FujiXLensRehberi/1.0 (kisisel fiyat takibi; gunde 3 istek)';

const cfg = await read(`${C}/ayarlar.json`);
const sources = await read(`${C}/kaynaklar.json`);
const lenses = await read(`${D}/lenses.json`);
const prices = await read(`${D}/prices.json`);
const hist = await read(`${D}/history.json`, {});
const oldDeals = (await read(`${D}/deals.json`, { firsatlar: [] })).firsatlar;
const now = new Date().toISOString(), today = now.slice(0, 10);
const name = Object.fromEntries(lenses.map(l => [l.id, `${l.b} ${l.n}`]));

// "46.999,00", "46999.00", "46,999.00", "46.999" -> 46999
export function num(s) {
  s = String(s).replace(/[^\d.,]/g, '');
  const m = s.match(/[.,](\d{1,2})$/), whole = m ? s.slice(0, m.index) : s;
  const n = Number(whole.replace(/[.,]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : null;
}
const text = h => h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

// Ürün sayfası: önce yapılandırılmış veri. Sayfadaki rastgele bir rakam asla fiyat sayılmaz.
export function product(h) {
  for (const m of h.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let j; try { j = JSON.parse(m[1].trim()); } catch { continue; }
    const q = [j];
    while (q.length) {
      const o = q.shift(); if (!o || typeof o !== 'object') continue;
      if (Array.isArray(o)) { q.push(...o); continue; }
      if ([].concat(o['@type'] || []).includes('Product') && o.offers) {
        const f = [].concat(o.offers)[0], p = num(f.price ?? f.lowPrice ?? '');
        const cur = f.priceCurrency || 'TRY';
        if (p && /^(TRY|TL)$/.test(cur)) return { p, stok: !/OutOfStock|SoldOut|Discontinued/i.test(f.availability || '') };
      }
      if (o['@graph']) q.push(o['@graph']); if (o.mainEntity) q.push(o.mainEntity);
    }
  }
  const tag = h.match(/<meta[^>]+(?:product:price:amount|itemprop=["']price["'])[^>]*>/i)?.[0] || h.match(/<[^>]+itemprop=["']price["'][^>]*content=[^>]+>/i)?.[0];
  const p = tag && num(tag.match(/content=["']([^"']+)/i)?.[1] || '');
  return p ? { p, stok: !/stokta yok|tükendi|gelince haber ver/i.test(text(h).slice(0, 6000)) } : null;
}
// Ürün görselinin adresi: yapılandırılmış veri, yoksa og:image. Dosya kopyalanmaz, sitede satıcının adresinden ve satıcı adıyla gösterilir.
const imgUrl = (u, base) => { try { u = new URL(String(u).replace(/&amp;/g, '&'), base); if (u.protocol === 'http:') u.protocol = 'https:'; return u.protocol === 'https:' && !/logo|placeholder|no-?image|resim-?yok|default|favicon|loading|blank|spacer|\.svg$/i.test(u.pathname) ? u.href : null; } catch { return null; } };
export function image(h, base) {
  const ok = u => imgUrl(u, base);
  for (const m of h.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let j; try { j = JSON.parse(m[1].trim()); } catch { continue; }
    const q = [j];
    while (q.length) {
      const o = q.shift(); if (!o || typeof o !== 'object') continue;
      if (Array.isArray(o)) { q.push(...o); continue; }
      if ([].concat(o['@type'] || []).includes('Product')) for (const i of [].concat(o.image || [])) { const u = ok(typeof i === 'object' ? i?.url || i?.contentUrl : i); if (u) return u; }
      if (o['@graph']) q.push(o['@graph']); if (o.mainEntity) q.push(o.mainEntity);
    }
  }
  const t = h.match(/<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]*>/i)?.[0], u = t?.match(/content=["']([^"']+)/i)?.[1];
  return u ? ok(u) : null;
}
// Liste sayfasında ürünün küçük görseli: önce adı (alt/title) eşleşen görsel, yoksa ürün adıyla aynı kutuda, araya fiyat girmeden duran en yakın görsel.
export function listingImage(h, re, base) {
  const R = new RegExp(re, 'i'), at = (t, n) => t.match(new RegExp(`\\s${n}=["']([^"']+)`, 'i'))?.[1] || '', src = t => { for (const n of ['data-src', 'data-original', 'data-lazy', 'data-lazy-src', 'src']) { const v = at(t, n), u = v && !v.startsWith('data:') && imgUrl(v, base); if (u) return u; } return null; };
  const T = [...h.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]);
  for (const t of T) if (R.test(text(at(t, 'alt'))) || R.test(text(at(t, 'title')))) { const u = src(t); if (u) return u; }
  let n = 0; const t = text(h.replace(/<img\b[^>]*>/gi, () => ` \u0001${n++}\u0001 `)), m = R.exec(t); if (!m) return null;
  const once = t.slice(Math.max(0, m.index - 500), m.index), son = t.slice(m.index + m[0].length, m.index + m[0].length + 300), fiyat = /\d\s*(?:TL|₺)/;
  const a = [...once.matchAll(/\u0001(\d+)\u0001/g)].pop(), b = son.match(/\u0001(\d+)\u0001/);
  if (a && !fiyat.test(once.slice(a.index))) { const u = src(T[a[1]]); if (u) return u; }
  return b && !fiyat.test(son.slice(0, b.index)) ? src(T[b[1]]) : null;
}
// Liste sayfası: ürün adından hemen sonra gelen TL fiyatı. sira: eski ve yeni fiyat yan yana yazılıyorsa kaçıncısı (varsayılan 1).
export function listing(h, re, sira = 1) {
  const t = text(h), m = new RegExp(re, 'i').exec(t); if (!m) return null;
  const p = t.slice(m.index + m[0].length, m.index + m[0].length + 260).matchAll(/(\d{1,3}(?:\.\d{3})+(?:,\d{2})?)\s*(?:TL|₺)/g);
  const q = [...p][sira - 1];
  return q ? { p: num(q[1]), stok: true } : null;
}

const robots = {}, pages = {}, last = {};
async function get(u) {
  const h = new URL(u).host, gap = 2500 - (Date.now() - (last[h] || 0));
  if (gap > 0) await wait(process.env.NO_WAIT ? 0 : gap);
  last[h] = Date.now();
  const r = await fetch(u, { headers: { 'user-agent': UA, 'accept-language': 'tr' }, signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.text();
}
// robots.txt "*" bölümünde yasaklanan yolu okumaz. robots.txt alınamazsa (404 hariç) o siteyi atlar.
async function allowed(u) {
  const x = new URL(u);
  if (!(x.origin in robots)) {
    try { robots[x.origin] = await get(x.origin + '/robots.txt'); }
    catch (e) { robots[x.origin] = /HTTP 40[4]|HTTP 410/.test(e.message) ? '' : null; }
  }
  const t = robots[x.origin]; if (t === null) throw new Error('robots.txt okunamadı');
  let mine = false, prev = false, best = { n: -1, ok: true };
  for (const line of t.split(/\r?\n/)) {
    const [, k, v] = line.replace(/#.*/, '').match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/) || []; if (!k) continue;
    if (/^user-agent$/i.test(k)) { mine = (prev && mine) || v === '*'; prev = true; continue; }
    prev = false;
    if (!mine || !v || !/^(dis)?allow$/i.test(k)) continue;
    const re = new RegExp('^' + v.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\?\$$/, '$'));
    if (re.test(x.pathname + x.search) && v.length >= best.n) best = { n: v.length, ok: /^allow$/i.test(k) };
  }
  return best.ok;
}

const report = [];
for (const s of sources) {
  const row = { lens: s.lens, satici: s.satici };
  try {
    if (!name[s.lens]) throw new Error('lens kimliği bilinmiyor');
    if (!(await allowed(s.url))) throw new Error('robots.txt izin vermiyor');
    pages[s.url] ??= get(s.url);
    const h = await pages[s.url], r = s.ara ? listing(h, s.ara, s.sira) : product(h);
    if (!r) throw new Error('fiyat bulunamadı');
    const list = prices.fiyat[s.lens] ??= [], old = list.find(x => x.s === s.satici);
    const key = `${s.lens}|${s.satici}`, H = hist[key] ??= [];
    // Bir okuma öncekinden aşırı farklıysa iki çalıştırma üst üste görülmeden kabul edilmez.
    if (old && (r.p < old.p * 0.5 || r.p > old.p * 2.5) && old.supheli !== r.p) { old.supheli = r.p; throw new Error(`şüpheli fiyat ${r.p}, teyit bekliyor`); }
    const item = { s: s.satici, p: r.p, y: !!s.yetkili, on: today, oto: true, stok: r.stok, url: s.url }, img = s.ara ? listingImage(h, s.ara, s.url) : image(h, s.url);
    if (img) item.img = img;
    old ? (delete old.supheli, Object.assign(old, item)) : list.push(item);
    if (r.stok) H.push([now, r.p]);
    hist[key] = H.slice(-400);
    row.p = r.p; row.stok = r.stok;
  } catch (e) {
    row.hata = e.message;
    // Ürün sayfası kaldırılmışsa eski fiyatı listede tutma.
    if (/HTTP (404|410)/.test(e.message) && !s.ara) { const o = prices.fiyat[s.lens]?.find(x => x.s === s.satici); if (o) o.stok = false; }
  }
  report.push(row); console.log(row.hata ? 'HATA' : 'OK  ', name[s.lens] || s.lens, '|', s.satici, '|', row.hata || `${row.p} TL${row.stok ? '' : ' (stok yok)'}`);
}
const ok = report.filter(r => !r.hata).length;
for (const l of Object.values(prices.fiyat)) l.sort((a, b) => (a.stok === false) - (b.stok === false) || (b.oto === true) - (a.oto === true) || a.p - b.p);

const median = a => { const b = [...a].sort((x, y) => x - y), i = b.length >> 1; return b.length % 2 ? b[i] : (b[i - 1] + b[i]) / 2; };
const firsatlar = [], since = Date.now() - cfg.gunPenceresi * 864e5;
for (const r of report) {
  if (r.hata || !r.stok) continue;
  const prev = hist[`${r.lens}|${r.satici}`].slice(0, -1).filter(x => Date.parse(x[0]) > since).map(x => x[1]), neden = [];
  const hedef = cfg.hedefFiyat[r.lens];
  if (hedef && r.p <= hedef) neden.push(`hedef fiyatın (${hedef} TL) altında`);
  if (prev.length >= cfg.enAzOkuma) {
    const m = median(prev), low = Math.min(...prev);
    if (r.p <= m * (1 - cfg.indirimYuzde / 100)) neden.push(`son ${cfg.gunPenceresi} günün olağan fiyatından %${Math.round((1 - r.p / m) * 100)} ucuz`);
    if (r.p <= low * (1 - cfg.yeniDipYuzde / 100)) neden.push(`kayıtlardaki en düşük fiyat (önceki ${low} TL)`);
  }
  if (!neden.length) continue;
  const id = `${r.lens}|${r.satici}|${r.p}`, src = sources.find(s => s.lens === r.lens && s.satici === r.satici);
  firsatlar.push({ id, lens: name[r.lens], satici: r.satici, yetkili: !!src.yetkili, fiyat: r.p, neden, url: src.url, ilkGorulme: oldDeals.find(d => d.id === id)?.ilkGorulme || now });
}
if (ok) prices.guncel = now;
await mkdir(D, { recursive: true });
await save(`${D}/prices.json`, prices); await save(`${D}/history.json`, hist);
await save(`${D}/deals.json`, { calisma: now, okunan: ok, toplam: sources.length, firsatlar });
await save(`${D}/rapor.json`, { calisma: now, satirlar: report });
console.log(`\n${ok}/${sources.length} kaynak okundu, ${firsatlar.length} fırsat.`);
if (!ok) process.exitCode = 1;

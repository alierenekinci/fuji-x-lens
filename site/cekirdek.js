// Ortak çekirdek: veriyi yükler, lens nesnelerini kurar, fiyat düşüşünü ve önerileri hesaplar.
// Tüm sayfalar bu dosyayı kullanır; tarayıcıya bağlı olmayan işlevler Node'da da çalışır (scripts/dogrula.mjs).
export const tl = n => Math.round(n).toLocaleString('tr-TR') + ' TL';
export const low = s => String(s).toLocaleLowerCase('tr');
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const url = u => /^https:\/\//.test(u || '') ? esc(u) : '';
export const nf = (x, d = 1) => x.toLocaleString('tr-TR', { maximumFractionDigits: d });
export const rng = (a, z, u = '') => a === z ? nf(a) + u : nf(a) + '–' + nf(z) + u;

const kind = (n, a, z) => /Balıkgözü/.test(n) ? 'Balıkgözü' : /Tilt|Shift/.test(n) ? 'Tilt-shift' : a !== z ? 'Zoom' : /Makro/.test(n) ? 'Makro' : a < 20 ? 'Geniş açı' : a <= 40 ? 'Standart' : a <= 100 ? 'Portre' : 'Tele';
const subk = (k, n, a, z) => k === 'Zoom' ? (z <= 24 ? 'Geniş açı zoom' : z / a >= 10 ? 'Süper zoom' : a >= 50 ? 'Tele zoom' : 'Standart zoom') : k === 'Geniş açı' ? (a <= 12 ? 'Ultra geniş (12 mm ve altı)' : 'Geniş (13-19 mm)') : k === 'Standart' ? (a <= 25 ? 'Sokak (20-25 mm)' : 'Normal (26-40 mm)') : k === 'Portre' ? (a <= 60 ? 'Kısa portre (41-60 mm)' : 'Uzun portre (61-100 mm)') : k === 'Tele' ? (a <= 200 ? 'Orta tele (101-200 mm)' : 'Uzun tele (200 mm üstü)') : '';
const ser = (b, n) => { const m = n.match(/^(XF|XC|Aurora|Sniper|Nokton|Ultron|APO-Ultron|Color-Skopar|Touit|Velvet|Iberit|Ibelux|Speedmaster|Creator|Trioplan|Primoplan|Biotar|Simera)\b/) || (b === 'Viltrox' && n.match(/\b(Pro|Air|EVO)\b/)); return m ? m[1] : b === 'Viltrox' ? 'Klasik' : b === 'Sigma' ? (/17-40/.test(n) ? 'Art' : 'Contemporary') : ''; };

// Motor kodu: [süzgeç grubu, tam ad]
export const MOTOR = { STM: ['STM', 'Adım motoru (STM)'], LSTM: ['STM', 'Lineer adım motoru'], RXD: ['STM', 'Adım motoru (RXD)'], DSM: ['STM', 'Dijital adım motoru (DSM)'], VCM: ['Lineer', 'Ses bobini (VCM)'], HLA: ['Lineer', 'Lineer motor (HLA)'], VXD: ['Lineer', 'Lineer motor (VXD)'], LM: ['Lineer', 'Lineer motor (LM)'], LM2: ['Lineer', 'İkiz lineer motor'], TLM: ['Lineer', 'Üçlü lineer motor'], QLM: ['Lineer', 'Dörtlü lineer motor'], DC: ['DC', 'DC motor'] };

const median = a => { const b = [...a].sort((x, y) => x - y), i = b.length >> 1; return b.length % 2 ? b[i] : (b[i - 1] + b[i]) / 2; };
// Gerçek indirim: aynı satıcının son 30 gündeki olağan fiyatına göre. Satıcının yazdığı "eski fiyat" kullanılmaz.
export function drop(h, p, now = Date.now()) {
  if (!h || !p) return null;
  const old = h.filter(x => Date.parse(x[0]) > now - 30 * 864e5).map(x => x[1]);
  while (old.length && old[old.length - 1] === p) old.pop();
  const all = h.filter(x => Date.parse(x[0]) > now - 30 * 864e5).map(x => x[1]);
  if (old.length < 4) return null;
  const m = median(all.length > old.length * 2 ? all : old), y = 1 - p / m;
  return y >= 0.03 ? { eski: m, yuzde: Math.round(y * 100), dip: p < Math.min(...old) } : null;
}

export async function load(base = '') {
  const J = async (f, d) => { try { const r = await fetch(base + 'data/' + f, { cache: 'no-cache' }); if (!r.ok) throw 0; return await r.json(); } catch { return d; } };
  const [cat, fiyat, firsat, gecmis, gorus] = await Promise.all([J('lenses.json'), J('prices.json', { fiyat: {} }), J('deals.json', { firsatlar: [] }), J('history.json', {}), J('gorusler.json', {})]);
  return cat && { L: build(cat, fiyat.fiyat, gecmis, gorus), firsat, gecmis, guncel: fiyat.guncel };
}
export function build(cat, fiyat, gecmis = {}, gorus = {}) {
  return cat.map((c, i) => {
    const m = c.n.match(/([\d.]+)(?:-(\d+))?mm F([\d.]+)(?:-([\d.]+))?/), every = fiyat[c.id] || [], all = every.filter(s => s.stok !== false), a = +m[1], z = +(m[2] || m[1]), set = c.n.includes('+') || / set$/.test(c.n), k = set ? 'Set' : kind(c.n, a, z), x = c.x || {}, best = all[0];
    return { i, id: c.id, b: c.b, n: c.n, full: c.b + ' ' + c.n, k, sk: subk(k, c.n, a, z), sr: ser(c.b, c.n), every, all, sel: all.slice(0, 3), t: c.t, s: c.s, x, r: gorus[c.id] || null, cat: c.cat, af: c.af, old: c.st === 'eski', soon: c.st === 'yakinda',
      p: best?.p ?? null, out: best ? null : every.find(s => s.stok === false) || null, y: all.some(s => s.y), g: c.s?.g || null, a, z, o: +m[3], e: +(m[4] || m[3]), set,
      d: best ? drop(gecmis[c.id + '|' + best.s], best.p) : null, img: every.find(s => s.img) || null, mo: c.af ? MOTOR[x.m]?.[0] || '' : '' };
  });
}

export const USE = {
  Portre: l => !l.set && l.z >= 50 && l.a <= 100 && l.o <= 2, 'Sokak ve günlük': l => l.a >= 15 && l.z <= 40 && l.o <= 2.8 && (l.g || 999) <= 300,
  'Manzara ve mimari': l => l.a <= 14 && l.k !== 'Balıkgözü', 'Gezi, tek lens': l => l.k === 'Zoom' && l.a <= 18 && l.z >= 45, 'Spor ve doğa': l => l.z >= 140,
  'Gece ve loş ortam': l => l.o <= 1.4, Makro: l => /Makro/.test(l.n) || l.x.mag >= .5, Video: l => l.af && (l.s?.ois || /Pro|Aurora|LM PZ|18-120/.test(l.n)) };

// ---------- Öneri motoru ----------
const special = l => l.set || l.soon || /Balıkgözü|Tilt|Shift|Aynalı|Prob|prob/.test(l.n);
const q = l => l.r?.p ?? 78, zoom = l => l.a !== l.z, near = (x, t) => Math.abs(Math.log(x / t));
const oAt = (l, f) => l.a === l.z ? l.o : l.o + (l.e - l.o) * Math.min(1, Math.max(0, Math.log(f / l.a) / Math.log(l.z / l.a)));
const kat = k => nf(k, k < 10 ? 1 : 0) + ' kat';
// Bir adayın, eldeki lensle uyum maliyeti: düşük olan iyi. Fiyat seviyesi, inceleme puanı, netleme, filtre çapı, hava koruması ve ağırlık.
function fit(l, x) {
  const t = Math.min(60000, Math.max(12000, l.p || 25000)), r = Math.log(x.p / t);
  return (r > 0 ? 1.5 * r : -.5 * r) - (q(x) - 80) / 9 + (l.af && !x.af ? 4 : 0) + (x.old ? 1 : 0) - (l.s?.wr === 'V' && x.s?.wr === 'V' ? .3 : 0) - (l.s?.flt && l.s.flt === x.s?.flt ? .4 : 0) - (l.b === x.b ? .15 : 0) - (x.y ? .15 : 0) - (x.d ? .3 : 0) + Math.min(1, Math.max(0, ((x.g || 350) / Math.max(250, l.g || 350) - 1.4) * .4));
}
function extras(l, x) {
  const o = [];
  if (l.s?.flt && l.s.flt === x.s?.flt) o.push(`filtre çapları aynı (${x.s.flt} mm)`);
  if (l.s?.wr === 'V' && x.s?.wr === 'V') o.push('ikisi de hava korumalı');
  if (l.g && x.g) o.push(`birlikte ${nf(l.g + x.g, 0)} g`);
  return o.slice(0, 2).join(', ');
}
/** Elindeki lensin yanına ne alınır: en çok üç, her biri farklı bir eksiği kapatır. */
export function pairs(l, L) {
  if (l.set) return [];
  const pool = L.filter(x => x.p && x !== l && !special(x)), R = [], used = new Set();
  const pick = (rol, ok, dist, why) => {
    const c = pool.filter(x => !used.has(x.id) && ok(x)).map(x => [fit(l, x) + dist(x), x]).sort((a, b) => a[0] - b[0])[0];
    if (c) { used.add(c[1].id); R.push({ l: c[1], rol, neden: why(c[1]), ek: extras(l, c[1]) }); }
  };
  const wide = x => `${rng(x.a, x.z)} mm, ${nf(l.a)} mm'ye göre kadrajın enini ${kat(l.a / x.a)} açar`, long = x => x.z / l.z > 6 ? `${rng(x.a, x.z)} mm, uzaktaki konuyu kadraja doldurur` : `${rng(x.a, x.z)} mm, konuyu ${kat(x.z / l.z)} yakınlaştırır`;
  const light = f => x => { const k = (oAt(l, x.a) / x.o) ** 2; return k >= 1.3 ? `${nf(x.a)} mm'de ${kat(k)} fazla ışık alır; arka planı da daha çok eritir` : `${nf(x.a)} mm F${x.o}: ${f}`; };
  const prime = (lo, hi, o) => x => !zoom(x) && x.a >= lo && x.a <= hi && x.o <= o;
  const stdZoom = x => zoom(x) && x.a <= 18 && x.z >= 40 && x.z <= 140, teleZoom = x => zoom(x) && x.a >= 50 && x.z >= 135;
  if (zoom(l)) {
    if (l.a >= 45) { // tele zoom
      pick('Günlük lens', stdZoom, x => near(x.a, 16) + near(x.z, Math.min(l.a, 70)) * .6, x => `${rng(x.a, x.z)} mm, ${nf(l.a)} mm'nin altındaki her şeyi kapsar`);
      pick('Loş ortam', prime(20, 36, 1.8), x => near(x.a, 28), light('iç mekân ve akşam için'));
      pick('Portre', prime(50, 60, 1.8), x => near(x.a, 56), light('portre için'));
    } else if (l.z <= 24) { // geniş açı zoom
      pick('Günlük lens', prime(27, 36, 1.8), x => near(x.a, 33), x => `${nf(x.a)} mm F${x.o}, geniş açının bittiği yerde doğal bakış açısı verir`);
      pick('Portre', prime(50, 60, 1.8), x => near(x.a, 56), x => `${nf(x.a)} mm F${x.o}, yüzü bozmadan arka planı eritir`);
      pick('Uzak konular', teleZoom, x => near(x.a, 55) + near(x.z, 230) * .4, long);
    } else { // standart ve süper zoom
      pick('Loş ortam', prime(22, 36, 1.8), x => near(x.a, 30) * .9, light('iç mekân ve akşam için'));
      if (l.z < 130) pick('Uzak konular', x => zoom(x) && x.a >= l.z * .65 && x.a <= l.z * 2 && x.z >= l.z * 2.4, x => near(x.a, l.z) + near(x.z, 250) * .9, long);
      if (l.z >= 130) pick('Portre', prime(50, 60, 1.8), x => near(x.a, 56), light('portre için'));
      if (l.a >= 14) pick('Daha geniş', x => x.a <= l.a * .8 && x.a >= 7 && x.z <= Math.max(20, l.a * 1.5), x => near(x.a, l.a * .65), wide);
      else pick('Portre', prime(50, 60, 1.8), x => near(x.a, 56), light('portre için'));
    }
  } else {
    if (l.a > 12) pick('Daha geniş', x => x.a >= Math.max(7, l.a * .33) && x.a <= l.a * .68 && x.z <= l.a * 1.05, x => near(x.a, l.a * .48) * 1.4 + (x.o > 3 ? .5 : 0), wide);
    if (l.a < 100) pick(l.a < 20 ? 'Günlük lens' : l.a < 45 ? 'Portre' : 'Daha uzun', x => !zoom(x) && x.a >= l.a * 1.45 && x.a >= (l.a < 20 ? 23 : 45) && x.a <= Math.max(l.a * 2.6, 36) && x.o <= 2.8, x => near(x.a, l.a < 20 ? 30 : Math.max(l.a * 1.9, 56)) * 1.6, long);
    if (l.a < 45) pick('Uzak konular', teleZoom, x => near(x.a, 60) * .8 + near(x.z, 250) * .4, long);
    else pick('Günlük zoom', stdZoom, x => near(x.a, 16) + near(x.z, 60) * .5, x => `${rng(x.a, x.z)} mm, lens değiştirmeden gezi ve günlük kullanım`);
  }
  return R;
}
/** Aynı işi gören başka lensler: daha ucuz, daha aydınlık, daha hafif. */
export function alts(l, L) {
  if (l.set) return [];
  const same = L.filter(x => x.p && x !== l && !x.soon && !x.set && x.k === l.k && (!l.af || x.af) && near(x.a, l.a) <= (zoom(l) ? .22 : .13) && near(x.z, l.z) <= (zoom(l) ? .32 : .13));
  const R = [], used = new Set(), add = (rol, c, why) => { const x = c.filter(x => !used.has(x.id))[0]; if (x) { used.add(x.id); R.push({ l: x, rol, neden: why(x) }); } };
  const byQ = (f) => (a, b) => f(a) - f(b);
  if (l.p) add('Daha ucuz', same.filter(x => x.p <= l.p * .8 && q(x) >= 75).sort(byQ(x => x.p / l.p - q(x) / 60)), x => `${tl(l.p - x.p)} daha ucuz${x.o > l.o * 1.12 ? `, ama F${x.o}` : ''}`);
  add('Daha aydınlık', same.filter(x => x.o <= l.o * .86).sort(byQ(x => x.o * 2 - q(x) / 20 + Math.log(x.p / 2e4))), x => `${kat((l.o / x.o) ** 2)} ışık${x.g && l.g ? `, ${nf(x.g, 0)} g` : ''}`);
  if (l.g) add('Daha hafif', same.filter(x => x.g && x.g <= l.g * .75).sort(byQ(x => x.g / l.g - q(x) / 80)), x => `%${Math.round((1 - x.g / l.g) * 100)} daha hafif${x.o > l.o * 1.12 ? `, ama F${x.o}` : ''}`);
  return R;
}

// Kullanım başına uygunluk puanı (0-10 civarı) ve gerekçesi
export const GOAL = {
  Portre: [l => USE.Portre(l) && !special(l), l => 6 - near(l.a, 56) * 4 - (l.o - 1.2) * 1.6, l => `${nf(l.a)} mm F${l.o} ile yüzü bozmadan arka planı eritir`],
  'Sokak ve günlük': [l => USE['Sokak ve günlük'](l) && !special(l) && !/Makro/.test(l.n), l => 6 - near(l.a, 26) * 4 - (l.o - 1.4) * .9 - (l.g || 250) / 220, l => `${nf(l.a)} mm, ${l.g ? nf(l.g, 0) + ' g ile' : ''} yanında taşıması kolay günlük lens`],
  'Manzara ve mimari': [l => USE['Manzara ve mimari'](l) && !special(l), l => 6 - near(Math.sqrt(l.a * Math.min(l.z, 20)), 11.5) * 3 + (zoom(l) ? .5 : 0) - (l.o > 3.6 ? .4 : 0), l => `${rng(l.a, l.z)} mm geniş açı, manzara ve dar mekânlar için`],
  'Gezi, tek lens': [l => USE['Gezi, tek lens'](l), l => 5 - near(l.a, 16) * 3 + Math.min(1.2, Math.log(l.z / 50) * .8) - (l.o - 2.8) * .8 + (l.s?.ois ? .4 : 0) + (l.s?.wr === 'V' ? .4 : 0) - (l.g || 400) / 500, l => `${rng(l.a, l.z)} mm, lens değiştirmeden geziyi çıkarır`],
  'Spor ve doğa': [l => USE['Spor ve doğa'](l) && !special(l) && l.af, l => 4.5 + Math.min(2, Math.log(l.z / 200) * 1.8) + (l.s?.ois ? .8 : 0) - (l.e - 4) * .3, l => `${nf(l.z)} mm'ye uzanır${l.s?.ois ? ', görüntüyü sabitler' : ''}`],
  'Gece ve loş ortam': [l => USE['Gece ve loş ortam'](l) && !special(l), l => 6 - near(l.a, 23) * 2 - (l.o - 1.2) * 3, l => `F${l.o}, F2.8 bir zoomdan ${kat((2.8 / l.o) ** 2)} fazla ışık alır`],
  Makro: [l => USE.Makro(l) && !/Balıkgözü|Tilt|Shift|[Pp]rob/.test(l.n), l => 5 + Math.min(1, (l.x.mag || .5)) + (l.af ? .5 : 0), l => `${l.x.mag ? nf(l.x.mag, 2) + 'x büyütme' : 'makro'}, böcek, çiçek ve ürün çekimi için`],
  Video: [l => USE.Video(l) && !special(l) && l.z <= 150, l => 5 + (l.s?.ois ? .8 : 0) + (/18-120/.test(l.n) ? 1 : 0) + (l.mo === 'Lineer' ? .4 : 0) - (l.o - 1.4) * .3, l => `${l.s?.ois ? 'görüntü sabitlemeli' : l.x.ring ? 'diyafram halkalı' : 'videoya uygun'}${l.mo === 'Lineer' ? ', sessiz lineer motorlu' : ''}`] };
export const GOALS = Object.keys(GOAL);
/** Bütçeye, kullanıma ve eldeki lenslere göre en çok üç set. */
export function sets({ butce, isler, elde = [], af = true, hafif = false }, L) {
  const own = L.filter(l => elde.includes(l.id)), covered = isler.filter(u => own.some(GOAL[u][0])), need = isler.filter(u => !covered.includes(u));
  const lists = need.map(u => { const [ok, sc] = GOAL[u]; return L.filter(l => l.p && l.p <= butce && !l.set && !l.old && !l.soon && (!af || l.af) && ok(l) && !elde.includes(l.id)).map(l => [l, sc(l) + (q(l) - 80) / 6 - (hafif ? (l.g || 350) / 180 : 0) + (l.y ? .2 : 0) + (l.d ? .3 : 0)]).sort((a, b) => b[1] - a[1]); });
  const missing = need.filter((u, i) => !lists[i].length).map(u => [u, Math.min(...L.filter(l => l.p && !l.set && !l.soon && (!af || l.af) && GOAL[u][0](l)).map(l => l.p))]);
  const L2 = lists.map(x => { const top = x.slice(0, 14), cheap = [...x].sort((a, b) => a[0].p - b[0].p).slice(0, 6); return [...new Map([...top, ...cheap].map(y => [y[0].id, y])).values()]; });
  const N = need.map((u, i) => [u, L2[i]]).filter(x => x[1].length), out = [];
  (function walk(i, S, sum, score) {
    if (sum > butce) return;
    if (i === N.length) { if (S.size) out.push({ S: new Map(S), sum, score: score - sum / butce * 1.2 }); return; }
    for (const [l, sc] of N[i][1]) {
      const had = S.get(l); let pen = 0;
      if (!had) for (const o of [...S.keys(), ...own]) if (!zoom(o) && !zoom(l) && near(o.a, l.a) < .22) pen += 2.5;
      S.set(l, [...(had || []), N[i][0]]); walk(i + 1, S, sum + (had ? 0 : l.p), score + sc - pen + (had ? .8 : 0)); had ? S.set(l, had) : S.delete(l);
    }
  })(0, new Map(), 0, 0);
  out.sort((a, b) => b.score - a.score);
  const res = [];
  for (const o of out) { const ids = [...o.S.keys()].map(l => l.id); if (res.every(r => ids.filter(i => r.ids.includes(i)).length < Math.max(1, ids.length - (ids.length > 2 ? 1 : 0)))) res.push({ ids, sum: o.sum, items: [...o.S].map(([l, u]) => ({ l, isler: u, neden: u.map(k => GOAL[k][2](l)).join('; ') })) }); if (res.length === 3) break; }
  const min = N.length ? N.reduce((s, [, x]) => s + Math.min(...x.map(y => y[0].p)), 0) : 0;
  return { setler: res, elinde: covered.map(u => [u, own.find(GOAL[u][0])]), eksik: missing, enAz: min };
}

// ---------- Görsel parçalar ----------
/** Ürün görseli yoksa lensin en-boy oranına göre çizimi. */
export function draw(l) {
  const [D, H] = (l.s?.d || '66x' + Math.round(40 + l.z * .35 + 20 / l.o)).split('x').map(Number), k = 84 / Math.max(D, H, 70), w = Math.max(20, D * k), h = Math.max(12, H * k), x = 50 - w / 2, y = 52 - h / 2, r = Math.min(4, h / 5), ribs = h > 26 ? Array.from({ length: Math.floor(w / 4) }, (_, i) => `<path d="M${(x + 2 + i * 4).toFixed(1)} ${(y + h * .3).toFixed(1)}v${(h * .26).toFixed(1)}"/>`).join('') : '';
  return `<svg class="cz" viewBox="0 0 100 104" role="img" aria-label="${esc(l.full)} temsili çizimi"><rect x="${x + w * .1}" y="${y + h - 1}" width="${w * .8}" height="5" rx="1" class="c2"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="c1"/>${ribs && `<g class="c3">${ribs}</g>`}${l.x.ring && h > 26 ? `<path class="c4" d="M${x} ${y + h * .78}h${w}"/>` : ''}<text x="50" y="${y + (h > 26 ? h * .2 : h / 2 + 3)}" class="ct">${nf(l.a)}${zoom(l) ? '-' + l.z : ''}</text></svg>`;
}
/** Satıcının sayfasındaki ürün görseli; açılmazsa çizime döner (bindPhotos). */
export const photo = (l, big) => l.img ? `<span class="foto" data-f="${l.i}"><img src="${url(l.img.img)}" alt="${esc(l.full)}" loading="${big ? 'eager' : 'lazy'}" decoding="async" referrerpolicy="no-referrer"></span>` : `<span class="foto cizim">${draw(l)}</span>`;
export const bindPhotos = L => document.addEventListener('error', e => { const f = e.target.closest?.('.foto[data-f]'); if (f) { f.classList.add('cizim'); f.innerHTML = draw(L[f.dataset.f]); } }, true);
export const badge = l => l.d ? `<span class="ind">%${l.d.yuzde} indirim</span>` : '';
/** Küçük lens kutusu: öneriler, rehber yazıları ve şeritler. link verilirse bağlantı, yoksa düğme olur. */
export function mini(l, { rol = '', neden = '', ek = '', link = null } = {}) {
  const t = link === null ? `button type="button" data-open="${l.i}"` : `a href="${link}#l=${l.id}"`;
  return `<${t} class="mini">${photo(l)}<span class="mt">${rol ? `<span class="rol">${esc(rol)}</span>` : ''}<span class="mn">${esc(l.full)}</span>${neden ? `<span class="why">${esc(neden)}${ek ? '; ' + esc(ek) : ''}.</span>` : ''}<span class="mp"><span class="num">${l.p ? tl(l.p) : 'Satışta değil'}</span>${badge(l)}</span></span></${link === null ? 'button' : 'a'}>`;
}
/** Diyafram çizimi: açıklığın gerçek oranı ve yaprak sayısı. */
export function iris(l) {
  const f = l.z, mm = n => f / n, max = mm(l.e === l.o ? l.o : l.e), O = l.e === l.o ? l.o : l.e, st = [O, ...(l.x.min > O ? [...(O < 4 && l.x.min > 8 ? [5.6] : []), l.x.min] : [])];
  const one = (n, i) => { const r = Math.max(1.4, 34 * mm(n) / max), b = l.x.bl; let hole = `<circle cx="50" cy="50" r="${r}" class="h"/>`, lines = '';
    if (b >= 3 && i) { const p = Array.from({ length: b }, (_, j) => { const a = j / b * 2 * Math.PI - Math.PI / 2; return [50 + r * Math.cos(a), 50 + r * Math.sin(a), 50 + 41 * Math.cos(a + 1.1), 50 + 41 * Math.sin(a + 1.1)]; }); hole = `<polygon points="${p.map(v => v[0].toFixed(1) + ',' + v[1].toFixed(1)).join(' ')}" class="h"/>`; lines = p.map(v => `<path d="M${v[0].toFixed(1)} ${v[1].toFixed(1)}L${v[2].toFixed(1)} ${v[3].toFixed(1)}"/>`).join(''); }
    return `<figure><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" class="b"/><circle cx="50" cy="50" r="41" class="d"/><g class="y">${lines}</g>${hole}</svg><figcaption><b>F${n}</b> ${i ? (i === st.length - 1 ? 'en kısık' : '') : 'en açık'}</figcaption></figure>`; };
  return `<div class="iris">${st.map(one).join('')}</div>`;
}

// ---------- Makineler ----------
export async function loadCams(base = '') {
  const J = async f => { try { const r = await fetch(base + 'data/' + f, { cache: 'no-cache' }); if (!r.ok) throw 0; return await r.json(); } catch { return null; } };
  const [c, u] = await Promise.all([J('cameras.json'), J('uretici.json')]);
  return { M: (c || []).map(camBuild), U: u || {} };
}
const STIL = { 'X-T': 'dslr', 'X-H': 'dslr', 'X-S': 'dslr', 'X-T10': 'dslr', 'X-T100': 'dslr', 'X-S1': 'dslr' };
export function camBuild(c, i) {
  const v = c.video || '', mp = c.mp || 0;
  return { ...c, i, full: 'Fujifilm ' + c.n, b: 'Fujifilm', old: c.st === 'eski', soon: c.st === 'yakinda', sabit: c.tip === 'sabit', stil: STIL[c.seri] || 'duz',
    kucuk: (c.g || 400) <= 460 || ['X-E', 'X-M', 'X-A', 'X-T100'].includes(c.seri), buyuk: (c.g || 0) >= 550 || c.seri === 'X-H',
    yuksek: mp >= 39, hizli: !!c.konu && (c.fps || c.fpse || 0) >= 15, videocu: /6\.2K|8K|DCI 4K|4K 60p|4K 120p/.test(v) && !/15p/.test(v), eskiAf: !c.pdaf, ibis: c.ibis || 0 };
}
// Fujifilm'in 40 MP gövdeler için önerdiği lensler ve 2019 sonrası XF'ler
const HR = /xf-8mm-f3-5|xf-16mm-f1-4|xf-18mm-f1-4|xf-23mm-f1-4$|xf-33mm-f1-4|xf-50mm-f1$|xf-56mm-f1-2$|xf-80mm|xf-90mm|xf-30mm|xf-8-16mm|xf-16-55mm-f2-8-ii|xf-50-140mm|xf-70-300mm|xf-150-600mm|xf-200mm|xf-500mm|xf-16-50mm-f2-8-4-8|xf-23mm-f2-8/;
const yuksekCoz = l => HR.test(l.id) || (l.b !== 'Fujifilm' && (l.r?.p || 0) >= 85 && (l.x.yil || 0) >= 2022);
const boy = l => +(l.s?.d || '').split('x')[1] || null;
/** Bir lensin bir makineye uyum puanı (yüksek iyi) ve gerekçeleri. Her lens her X-mount gövdeye takılır; bu yalnızca "daha uygun" sıralamasıdır. */
export function camFit(m, l) {
  let p = 0; const o = [], uy = [], g = l.g || 350, D = boy(l);
  if (m.kucuk) { if (g <= 250) { p += 1.2; o.push(`${nf(g, 0)} g, küçük gövdede dengeli`); } else if (g >= 550) { p -= 1.8; uy.push('bu küçük gövdede öne ağır basar'); } else if (g >= 420) p -= .6; }
  if (m.buyuk && g >= 500) { p += .6; o.push('büyük tutamakla rahat taşınır'); }
  if (m.ovf && !m.sabit && D && D > 75) { p -= 1; uy.push('optik vizörde kadrajın köşesini kapatabilir'); } else if (m.ovf && !m.sabit && D && D <= 50) { p += .6; o.push('optik vizörü kapatmayan kısa gövde'); }
  if (!m.ibis && l.z >= 90 && !l.s?.ois) { p -= 1.2; uy.push('gövdede ve lenste sabitleme yok, tele uçta titreme riski'); } else if (!m.ibis && l.s?.ois) { p += .7; o.push('gövdede olmayan sabitlemeyi lens sağlar'); } else if (m.ibis && !l.s?.ois && l.a === l.z && l.o <= 1.4) { p += .4; o.push('gövde içi sabitleme bu aydınlık lensi de sabitler'); }
  if (m.yuksek) { if (yuksekCoz(l)) { p += 1.1; o.push(`${nf(m.mp, 0)} MP sensörün ayrıntısını verecek kadar keskin`); } else if (l.b === 'Fujifilm' && (l.x.yil || 2020) < 2016) { p -= .5; uy.push(`${nf(m.mp, 0)} MP'de köşelerde yumuşak kalabilir`); } }
  if (m.hizli && l.mo === 'Lineer' && l.z >= 50) { p += 1; o.push('lineer motor, gövdenin hızlı takibine yetişir'); }
  if (m.videocu && l.af) { if (l.s?.ois || /PZ/.test(l.n)) { p += .5; o.push('videoda sabit ve sessiz'); } else if (l.mo === 'Lineer') { p += .3; o.push('sessiz lineer motor'); } }
  if (m.wr && l.s?.wr === 'V') { p += .6; o.push('ikisi de hava korumalı'); }
  if (m.kumanda === 'klasik' && l.x.ring === 1 && !m.kucuk) { p += .3; o.push('diyafram halkası, gövdenin klasik kadranlarıyla uyumlu'); }
  if (m.eskiAf && l.af) { if (l.b !== 'Fujifilm') { p -= 1.5; uy.push('eski gövdede üçüncü parti otofokus sorunlu olabilir'); } else if (l.mo === 'Lineer' || l.mo === 'STM') p -= .3; }
  if (m.eskiAf && !l.af) { p += .5; o.push('manuel netleme bu gövdenin zayıf otofokusunu dert etmez'); }
  if (!m.eskiAf && !l.af && m.hizli) p -= .5;
  if (m.yil && l.x.yil && l.b !== 'Fujifilm' && l.af && m.yil < 2018) { p -= .5; if (!uy.length) uy.push('yeni üçüncü parti lensler için gövde yazılımını güncelle'); }
  return { p, neden: o.slice(0, 2), uyari: uy[0] || '' };
}
/** Makineye göre kullanım başına en uygun lensler. */
export function camPicks(m, L, { haric = [], isler = GOALS, n = 2 } = {}) {
  if (m.sabit) return [];
  return isler.map(u => { const [ok, sc, why] = GOAL[u];
    const A = L.filter(l => l.p && !l.set && !l.soon && !l.old && !haric.includes(l.id) && ok(l)).map(l => { const f = camFit(m, l); return { l, f, s: sc(l) + f.p * 1.15 + ((l.r?.p ?? 78) - 80) / 7 - Math.log(l.p / 20000) * .5 }; }).sort((a, b) => b.s - a.s).slice(0, n);
    return { is: u, A: A.map(x => ({ l: x.l, rol: u, neden: [why(x.l), ...x.f.neden].join('; '), uyari: x.f.uyari })) };
  }).filter(x => x.A.length);
}
/** Bir lense en uygun güncel makineler. */
export const bestCams = (l, M, n = 3) => M.filter(m => !m.sabit && !m.old && !m.soon).map(m => ({ m, f: camFit(m, l) })).sort((a, b) => b.f.p - a.f.p).slice(0, n);
/** Temsili makine çizimi: gövde stili, vizör ve lens. */
export function drawCam(m) {
  const dslr = m.stil === 'dslr', W = m.kucuk ? 70 : 78, x = 50 - W / 2, y = dslr ? 40 : 36, H = m.sabit ? 30 : 34;
  const hump = dslr ? `<path class="c1" d="M${38} ${y}l4-12h16l4 12z"/>` : m.vf || m.ovf ? `<rect class="c2" x="${x + 4}" y="${y + 4}" width="12" height="7" rx="1.5"/>` : '';
  const lens = m.sabit ? `<rect class="c2" x="40" y="${y + H}" width="20" height="5" rx="1"/>` : `<rect class="c2" x="37" y="${y + H}" width="26" height="12" rx="2"/>`;
  return `<svg class="cz" viewBox="0 0 100 104" role="img" aria-label="${esc(m.full)} temsili çizimi">${hump}<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="5" class="c1"/>${lens}<circle cx="50" cy="${y + H / 2 + 2}" r="${m.sabit ? 9 : 11}" class="c3" fill="none" stroke-width="2"/><text x="50" y="${y - (dslr ? 16 : 5)}" class="cn">${esc(m.n)}</text></svg>`;
}
/** Wikimedia Commons'taki açık lisanslı fotoğraf; yoksa ya da açılmazsa çizim (bindCamPhotos). */
export const camImg = (m, w = 480) => m.foto ? 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(m.foto.f) + '?width=' + w : '';
export const camPhoto = (m, big) => m.foto ? `<span class="foto mfoto" data-m="${esc(m.id)}"><img src="${url(camImg(m, big ? 800 : 400))}" alt="${esc(m.full)}" loading="${big ? 'eager' : 'lazy'}" decoding="async" title="Fotoğraf: ${esc(m.foto.a)}, ${esc(m.foto.lic)}, Wikimedia Commons"></span>` : `<span class="foto cizim">${drawCam(m)}</span>`;
export const camCredit = m => m.foto ? `Fotoğraf: <a href="${url(m.foto.p)}" rel="noopener" target="_blank">${esc(m.foto.a || 'Wikimedia Commons')}</a>, ${esc(m.foto.lic)}, Wikimedia Commons` : 'Temsili çizim';
export const bindCamPhotos = M => document.addEventListener('error', e => { const f = e.target.closest?.('.mfoto[data-m]'); if (f) { const m = M.find(x => x.id === f.dataset.m); f.className = 'foto cizim'; f.innerHTML = m ? drawCam(m) : ''; } }, true);

// ---------- Çantam: yalnızca bu tarayıcıda saklanır ----------
const CK = 'fujix-canta';
export function canta() { try { const o = JSON.parse(localStorage.getItem(CK) || 'null'); return { m: Array.isArray(o?.m) ? o.m.filter(x => typeof x === 'string') : [], l: Array.isArray(o?.l) ? o.l.filter(x => typeof x === 'string') : [] }; } catch { return { m: [], l: [] }; } }
export function cantaYaz(c) { try { localStorage.setItem(CK, JSON.stringify({ m: [...new Set(c.m)].slice(0, 6), l: [...new Set(c.l)].slice(0, 40) })); return true; } catch { return false; } }
export function cantaDegis(tur, id) { const c = canta(), on = !c[tur].includes(id); c[tur] = on ? [...c[tur], id] : c[tur].filter(x => x !== id); cantaYaz(c); return on; }

// ---------- Üretici içeriği ----------
/** Resmi ürün sayfası, örnek fotoğraflar ve üreticinin kendi sayfasında yayımladığı video. Video tıklanınca yüklenir. */
export function uretici(id, ad, U) {
  const e = U?.[id] || {}, q = encodeURIComponent(ad), v = (e.v || []).filter(x => /^[\w-]{11}$/.test(x));
  const lk = [e.u && `<a href="${url(e.u)}" rel="noopener" target="_blank">Resmi ürün sayfası</a>`, e.o && `<a href="${url(e.o)}" rel="noopener" target="_blank">Üreticinin örnek fotoğrafları</a>`, `<a href="https://www.youtube.com/results?search_query=${q}%20official" rel="noopener" target="_blank">Üretici videolarını ara</a>`].filter(Boolean);
  return `<section><h4>Üreticiden</h4>${v.map(x => `<div class="yt"><button type="button" data-yt="${x}" aria-label="${esc(ad)} tanıtım videosunu oynat"><img src="https://i.ytimg.com/vi/${x}/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer"><span>Tanıtım videosunu oynat</span></button></div>`).join('')}${e.u ? '' : '<p class="sm">Üreticinin bu model için güncel bir ürün sayfası bulunamadı.</p>'}<p class="links" style="margin-top:10px">${lk.join('')}</p>${v.length ? '<p class="sm" style="margin-top:6px">Video, üreticinin kendi ürün sayfasında yayımladığı tanıtım videosudur; oynatınca YouTube\'dan yüklenir.</p>' : ''}</section>`;
}
export const bindYt = () => document.addEventListener('click', e => { const b = e.target.closest?.('[data-yt]'); if (!b) return; const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1`; f.title = b.getAttribute('aria-label'); f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; b.replaceWith(f); });

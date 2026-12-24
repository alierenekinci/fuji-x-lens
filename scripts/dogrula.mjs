// Veri ve öneri motoru denetimi. Sorun varsa listeler ve hata koduyla çıkar.
import { readFileSync } from 'node:fs';
import { build, pairs, alts, sets, drop, GOALS, MOTOR } from '../site/cekirdek.js';
const J = f => JSON.parse(readFileSync(new URL('../site/data/' + f, import.meta.url), 'utf8')), E = [], ok = (c, m) => c || E.push(m);
const cat = J('lenses.json'), pr = J('prices.json').fiyat, go = J('gorusler.json'), ids = new Set(cat.map(c => c.id));
ok(ids.size === cat.length, 'yinelenen lens kimliği var');
for (const c of cat) {
  ok(/([\d.]+)(?:-(\d+))?mm F([\d.]+)/.test(c.n), c.id + ': ad biçimi okunamıyor');
  const x = c.x || {}, o = +(c.n.match(/mm F([\d.]+)/)?.[1]);
  ok(!x.min || x.min >= o, `${c.id}: en kısık F${x.min}, en açıktan (F${o}) küçük`);
  ok(!x.bl || (x.bl >= 2 && x.bl <= 20), c.id + ': yaprak sayısı şüpheli'); ok(!x.m || MOTOR[x.m], c.id + ': bilinmeyen motor kodu ' + x.m);
  ok(!x.m || c.af, c.id + ': manuel lenste motor var'); ok(!x.eg || (([e, g]) => +e >= +g)(x.eg.split('/')), c.id + ': grup sayısı elemandan fazla');
}
for (const i in go) { ok(ids.has(i), 'görüş: bilinmeyen lens ' + i); ok(/^https:/.test(go[i].u), 'görüş: kaynak yok ' + i); }
for (const i in pr) ok(ids.has(i), 'fiyat: bilinmeyen lens ' + i);
const L = build(cat, pr, J('history.json'), go);
for (const l of L) for (const r of [...pairs(l, L), ...alts(l, L)]) { ok(r.l !== l && r.l.p, l.id + ': geçersiz öneri'); ok(!/NaN|undefined|Infinity/.test(r.neden + (r.ek || '')), `${l.id}: bozuk gerekçe "${r.neden}"`); }
for (const butce of [10000, 30000, 60000, 120000, 250000]) for (const g of GOALS) for (const h of GOALS) for (const s of sets({ butce, isler: [...new Set([g, h])], elde: [] }, L).setler) ok(s.sum <= butce && s.items.length, `set bütçeyi aşıyor: ${g}, ${h}, ${butce}`);
const T = Date.now(), H = (...p) => p.map((v, i) => [new Date(T - (p.length - i) * 288e5).toISOString(), v]);
ok(drop(H(100, 100, 100, 100, 90), 90)?.yuzde === 10, 'indirim hesabı: düşüş görülmedi'); ok(!drop(H(100, 100, 100, 100, 101), 101), 'indirim hesabı: artış indirim sayıldı'); ok(!drop(H(100, 90), 90), 'indirim hesabı: az okuma');
console.log(E.length ? E.join('\n') : `Sorun yok: ${cat.length} lens, ${Object.keys(go).length} görüş.`); process.exitCode = E.length ? 1 : 0;

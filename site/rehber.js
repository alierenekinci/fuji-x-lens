// Rehber yazılarındaki lens kutularını, tabloları ve "yanına ne alınır" önerilerini güncel veriyle doldurur.
import { load, tl, esc, nf, rng, pairs, mini, badge, bindPhotos, MOTOR } from './cekirdek.js?v=3';
const data = await load('../');
if (data) {
  const L = data.L, by = new Map(L.map(l => [l.id, l])); bindPhotos(L);
  for (const k of document.querySelectorAll('[data-kutu]')) k.innerHTML = [...k.querySelectorAll('[data-id]')].map(a => by.has(a.dataset.id) ? mini(by.get(a.dataset.id), { neden: a.dataset.neden, link: '../' }) : '').join('');
  for (const k of document.querySelectorAll('[data-yan]')) { const l = by.get(k.dataset.yan), p = l ? pairs(l, L) : []; if (p.length) k.innerHTML = p.map(x => mini(x.l, { ...x, link: '../' })).join(''); }
  const R = [['Fiyat', l => l.p ? tl(l.p) + ' ' + badge(l) : 'Satışta değil'], ['Odak', l => rng(l.a, l.z, ' mm')], ['En açık', l => 'F' + (l.o === l.e ? l.o : l.o + '–' + l.e)], ['Ağırlık', l => l.g ? nf(l.g, 0) + ' g' : '–'], ['Yaprak', l => l.x.bl || '–'], ['Motor', l => MOTOR[l.x.m]?.[1] || '–'], ['Sabitleme', l => l.s?.ois ? 'Var' : 'Yok'], ['Hava koruması', l => ({ V: 'Var', B: 'Bayonette', Y: 'Yok' })[l.s?.wr] || '–'], ['İnceleme puanı', l => l.r?.p || '–']];
  for (const k of document.querySelectorAll('[data-tablo]')) { const A = k.dataset.tablo.split(',').map(i => by.get(i)).filter(Boolean); k.innerHTML = `<table><thead><tr><th scope="col" style="padding:10px 12px"><span class="vh">Özellik</span></th>${A.map(l => `<th scope="col" style="padding:10px 12px;white-space:normal"><a href="../#l=${l.id}">${esc(l.full)}</a></th>`).join('')}</tr></thead><tbody>${R.map(([t, f]) => `<tr><th scope="row">${t}</th>${A.map(l => `<td>${f(l)}</td>`).join('')}</tr>`).join('')}</tbody></table>`; }
}

/** Lens listesinin süzgeçleri, sıralaması ve grupları. Arayüze bağlı değildir. */
import { low, tl, USE, type Lens } from '../cekirdek.js'

export const AP: Record<string, number> = { 'F1.4 veya aydınlık': 1.4, F2: 2, 'F2.8': 2.8, F4: 4 }
export const WT: Record<string, number> = { '200 g altı': 200, '300 g altı': 300, '500 g altı': 500 }
export const INDIRIMDE = 'İndirimde'
export const FE: Record<string, (l: Lens) => boolean> = {
  [INDIRIMDE]: (l) => !!l.d, 'Yetkili satıcıda': (l) => l.y, 'İnceleme puanı 85+': (l) => (l.r?.p ?? 0) >= 85, 'Diyafram halkalı': (l) => l.x.ring === 1,
  'Görüntü sabitlemeli': (l) => !!l.s?.ois, 'Hava korumalı': (l) => l.s?.wr === 'V', 'Eski modelleri gizle': (l) => !l.old, 'Yakında çıkacak': (l) => l.soon,
}
export const TURLER = ['Zoom', 'Geniş açı', 'Standart', 'Portre', 'Tele', 'Makro', 'Balıkgözü', 'Tilt-shift', 'Set']
export const MOTORLAR = [['Lineer', 'Lineer'], ['STM', 'Adım motoru (STM)'], ['DC', 'DC']] as const

/** Matrisin sütunları (odak) ve satırları (diyafram) */
export const COLS: [string, string, number, number][] = [['Ultra geniş', '≤12 mm', 0, 13], ['Geniş', '13–20', 13, 21], ['Standart', '21–40', 21, 41], ['Portre', '41–100', 41, 101], ['Tele', '100+', 101, 1e4]]
export const ROWS: [string, string, number, number][] = [['F0.85–1.4', 'F1.4 veya daha aydınlık', 0, 1.45], ['F1.5–2', 'F1.5 ile F2 arası', 1.45, 2.05], ['F2.2–2.8', 'F2.2 ile F2.8 arası', 2.05, 2.85], ['F3.5+', 'F3.5 ve daha karanlık', 2.85, 99]]
const inCol = (l: Lens, c: number) => !l.set && l.a < COLS[c]![3] && l.z >= COLS[c]![2]
const inRow = (l: Lens, r: number) => !l.set && l.o >= ROWS[r]![2] && l.o < ROWS[r]![3]

export interface Suzgec {
  all: boolean; use: string; b: string[]; sr: string[]; k: string[]; sk: string[]; fo: string; mo: string[]; ap: string; wt: string; fe: string[]
  q: string; p0: string; p1: string; f0: string; f1: string; mc: string; mr: string
}
export type DiziAlani = 'b' | 'sr' | 'k' | 'sk' | 'mo' | 'fe'
export type TekAlan = 'use' | 'fo' | 'ap' | 'wt'
const DIZILER: DiziAlani[] = ['b', 'sr', 'k', 'sk', 'mo', 'fe']
export const bos = (): Suzgec => ({ all: false, use: '', b: [], sr: [], k: [], sk: [], fo: '', mo: [], ap: '', wt: '', fe: [], q: '', p0: '', p1: '', f0: '', f1: '', mc: '', mr: '' })

/** Adresten ya da kayıttan gelen, güvenilmeyen değeri süzgece çevirir. */
export function temizle(ham: unknown): Suzgec {
  if (!ham || typeof ham !== 'object') return bos()
  const o = ham as Record<string, unknown>
  const str = (k: string) => (typeof o[k] === 'string' ? (o[k] as string) : '')
  const arr = (k: string) => (Array.isArray(o[k]) ? (o[k] as unknown[]).filter((x): x is string => typeof x === 'string' && x !== '') : [])
  const biri = (k: string, s: object) => (Object.hasOwn(s, str(k)) ? str(k) : '')
  const sayi = (k: string) => (/^\d*$/.test(str(k)) ? str(k) : '')
  const sira = (k: string, n: number) => (/^\d$/.test(str(k)) && +str(k) < n ? str(k) : '')
  return {
    all: o.all === true || o.all === '1', use: biri('use', USE), b: arr('b'), sr: arr('sr'), k: arr('k'), sk: arr('sk'), fo: ['Otofokus', 'Manuel'].includes(str('fo')) ? str('fo') : '',
    mo: arr('mo').filter((x) => MOTORLAR.some((m) => m[0] === x)), ap: biri('ap', AP), wt: biri('wt', WT), fe: arr('fe').filter((x) => Object.hasOwn(FE, x)),
    q: str('q'), p0: sayi('p0'), p1: sayi('p1'), f0: sayi('f0'), f1: sayi('f1'), mc: sira('mc', COLS.length), mr: sira('mr', ROWS.length),
  }
}
export function adrestenOku(p: URLSearchParams): Suzgec {
  return temizle(Object.fromEntries([...p].map(([k, v]) => [k, (DIZILER as string[]).includes(k) ? v.split(',').filter(Boolean) : v])))
}
export function adreseYaz(S: Suzgec): URLSearchParams {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(S)) if (Array.isArray(v) ? v.length : v) p.set(k, Array.isArray(v) ? v.join(',') : v === true ? '1' : String(v))
  return p
}

type Kosul = 'sale' | 'm' | 'q' | 'p' | 'f' | DiziAlani | TekAlan
const aranan = (s: string) => low(s).replace(/f\//g, 'f')
const KOSUL: Record<Kosul, (l: Lens, S: Suzgec) => boolean> = {
  sale: (l, S) => S.all || l.p != null,
  m: (l, S) => (S.mc === '' || inCol(l, +S.mc)) && (S.mr === '' || inRow(l, +S.mr)),
  use: (l, S) => !S.use || USE[S.use]!(l),
  b: (l, S) => !S.b.length || S.b.includes(l.b),
  sr: (l, S) => !S.sr.some((x) => x.startsWith(`${l.b}|`)) || S.sr.includes(`${l.b}|${l.sr}`),
  k: (l, S) => !S.k.length || S.k.includes(l.k),
  sk: (l, S) => !S.sk.some((x) => x.startsWith(`${l.k}|`)) || S.sk.includes(`${l.k}|${l.sk}`),
  fo: (l, S) => !S.fo || l.af === (S.fo === 'Otofokus'),
  mo: (l, S) => !S.mo.length || S.mo.includes(l.mo),
  ap: (l, S) => !S.ap || l.o <= AP[S.ap]!,
  wt: (l, S) => !S.wt || (!!l.g && l.g < WT[S.wt]!),
  fe: (l, S) => S.fe.every((x) => FE[x]!(l)),
  p: (l, S) => (!+S.p0 || (l.p ?? 0) >= +S.p0) && (!+S.p1 || (!!l.p && l.p <= +S.p1)),
  f: (l, S) => (!+S.f0 || l.z >= +S.f0) && (!+S.f1 || l.a <= +S.f1),
  q: (l, S) => {
    if (!S.q.trim()) return true
    const h = aranan([l.full, l.k, l.sk, l.t, ...l.every.map((s) => s.s)].join(' '))
    return aranan(S.q.trim()).split(/\s+/).every((w) => h.includes(w))
  },
}
const KOSULLAR = Object.keys(KOSUL) as Kosul[]
export const gecer = (l: Lens, S: Suzgec, haric: Kosul[] = []) => KOSULLAR.every((k) => haric.includes(k) || KOSUL[k](l, S))
/** Seçilirse kaç lens kalır: `haric` verilen süzgeçler sayımda yok sayılır. */
export const say = (L: Lens[], S: Suzgec, f: (l: Lens) => boolean, ...haric: Kosul[]) => L.reduce((n, l) => n + (f(l) && gecer(l, S, haric) ? 1 : 0), 0)

export function matris(L: Lens[], S: Suzgec) {
  const A = L.filter((l) => !l.set && gecer(l, S, ['m']))
  return ROWS.map((_, r) => COLS.map((_, c) => {
    const hucre = A.filter((l) => inCol(l, c) && inRow(l, r))
    const fiyatlar = hucre.flatMap((l) => (l.p ? [l.p] : []))
    return hucre.length ? { adet: hucre.length, enUcuz: fiyatlar.length ? Math.min(...fiyatlar) : null } : null
  }))
}

export interface Secili { id: string; yazi: string; kaldir: (S: Suzgec) => Suzgec }
export function seciliSuzgecler(S: Suzgec): Secili[] {
  const on: Secili[] = []
  if (S.mc !== '' || S.mr !== '') on.push({ id: 'm', yazi: [S.mc && COLS[+S.mc]![0], S.mr && ROWS[+S.mr]![0]].filter(Boolean).join(', '), kaldir: (s) => ({ ...s, mc: '', mr: '' }) })
  for (const k of ['use', 'fo', 'ap', 'wt'] as const) if (S[k]) on.push({ id: k, yazi: S[k], kaldir: (s) => ({ ...s, [k]: '' }) })
  for (const k of DIZILER) for (const v of S[k]) if (v !== INDIRIMDE) on.push({ id: `${k}:${v}`, yazi: k === 'mo' ? `${v} motor` : v.replace('|', ' '), kaldir: (s) => diziYaz(s, k, s[k].filter((x) => x !== v)) })
  if (+S.p0 || +S.p1) on.push({ id: 'p', yazi: `${+S.p0 ? tl(+S.p0) : '0 TL'} – ${+S.p1 ? tl(+S.p1) : 'üst sınır yok'}`, kaldir: (s) => ({ ...s, p0: '', p1: '' }) })
  if (+S.f0 || +S.f1) on.push({ id: 'f', yazi: `${+S.f0 || 4}–${+S.f1 || 600} mm`, kaldir: (s) => ({ ...s, f0: '', f1: '' }) })
  return on
}
/** Marka ya da tür kalkınca ona bağlı seri ve alt tür seçimleri de kalkar. */
export function diziYaz(S: Suzgec, k: DiziAlani, v: string[]): Suzgec {
  const y = { ...S, [k]: v }
  if (k === 'b') y.sr = y.sr.filter((x) => y.b.includes(x.split('|')[0]!))
  if (k === 'k') y.sk = y.sk.filter((x) => y.k.includes(x.split('|')[0]!))
  return y
}

// ---------- Sıralama ve gruplama ----------
const onerilen = (l: Lens) => ((l.r?.p ?? 76) - 78) / 5 + (l.af ? 2 : 0) + (l.d ? 1 + l.d.yuzde / 6 : 0) + (l.y ? 0.4 : 0) - (l.p ? Math.log(l.p / 15000) * 0.7 : 9) - (l.old ? 1 : 0)
const ucuz = (l: Lens) => l.p ?? 1e9
export const SIRALAR = [
  { value: 'o', label: 'Önerilen' }, { value: 'p', label: 'Önce ucuz' }, { value: 'd', label: 'Önce pahalı' }, { value: 'f', label: 'Odak uzaklığı' },
  { value: 'l', label: 'En aydınlık' }, { value: 'g', label: 'En hafif' }, { value: 'r', label: 'İnceleme puanı' }, { value: 'i', label: 'En çok indirim' },
] as const
export type Sira = (typeof SIRALAR)[number]['value']
export const KARSILASTIR: Record<Sira, (x: Lens, y: Lens) => number> = {
  o: (x, y) => onerilen(y) - onerilen(x), p: (x, y) => ucuz(x) - ucuz(y) || x.a - y.a, d: (x, y) => (y.p ?? -1) - (x.p ?? -1), f: (x, y) => x.a - y.a || x.z - y.z, l: (x, y) => x.o - y.o || ucuz(x) - ucuz(y),
  g: (x, y) => (x.g || 1e5) - (y.g || 1e5), r: (x, y) => (y.r?.p || 0) - (x.r?.p || 0) || ucuz(x) - ucuz(y), i: (x, y) => (y.d?.yuzde || 0) - (x.d?.yuzde || 0) || ucuz(x) - ucuz(y),
}
export const GRUPLAR = [{ value: 'yok', label: 'Yok' }, { value: 'm', label: 'Odak aralığı' }, { value: 'b', label: 'Marka' }, { value: 'k', label: 'Tür' }, { value: 'c', label: 'Bütçe' }] as const
export type Grup = (typeof GRUPLAR)[number]['value']
const odakAdi = (a: number) => (a < 13 ? 'Ultra geniş, 12 mm ve altı' : a < 20 ? 'Geniş, 13-19 mm' : a <= 28 ? 'Sokak ve gezi, 20-28 mm' : a <= 40 ? 'Normal, 29-40 mm' : a <= 60 ? 'Kısa portre, 41-60 mm' : a <= 100 ? 'Uzun portre, 61-100 mm' : 'Tele, 100 mm üstü')
const butceAdi = (p: number | null) => (!p ? 'Satışta bulunamayan' : p <= 10000 ? '10.000 TL altı' : p <= 20000 ? '10.000-20.000 TL' : p <= 35000 ? '20.000-35.000 TL' : p <= 60000 ? '35.000-60.000 TL' : '60.000 TL üstü')
export function grupla(V: Lens[], G: Exclude<Grup, 'yok'>): [string, Lens[]][] {
  const ad = { m: (l: Lens) => odakAdi(Math.sqrt(l.a * l.z)), b: (l: Lens) => l.b, k: (l: Lens) => l.k, c: (l: Lens) => butceAdi(l.p) }[G]
  const M = new Map<string, Lens[]>()
  for (const l of V) M.set(ad(l), [...(M.get(ad(l)) ?? []), l])
  const sira = G === 'm' ? [5, 15, 25, 35, 50, 80, 200].map(odakAdi) : G === 'c' ? [1, 11000, 21000, 36000, 61000, 0].map(butceAdi) : [...M.keys()].sort((x, y) => M.get(y)!.length - M.get(x)!.length)
  return sira.flatMap((g) => (M.has(g) ? [[g, M.get(g)!] as [string, Lens[]]] : []))
}

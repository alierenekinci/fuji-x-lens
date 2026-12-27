import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { load, loadCams, pairs, type Firsat, type Gecmis, type Lens, type Makine, type Oneri, type UreticiKaydi } from '../cekirdek.js'

/** Sayfanın site köküne göre yolu: '' ya da '../' */
export const Kok = createContext('')
export const useKok = () => useContext(Kok)

export interface Veri {
  L: Lens[]
  M: Makine[]
  U: Record<string, UreticiKaydi>
  lens: Map<string, Lens>
  makine: Map<string, Makine>
  gecmis: Gecmis
  firsatlar: Firsat[]
  guncel?: string
  yanina: (l: Lens) => Oneri[]
}

let istek: Promise<Veri | null> | null = null
async function oku(kok: string): Promise<Veri | null> {
  const [d, c] = await Promise.all([load(kok), loadCams(kok)])
  if (!d) return null
  const bellek = new Map<Lens, Oneri[]>()
  return {
    L: d.L, M: c.M, U: c.U, gecmis: d.gecmis, guncel: d.guncel, firsatlar: d.firsat.firsatlar ?? [],
    lens: new Map(d.L.map((l) => [l.id, l])), makine: new Map(c.M.map((m) => [m.id, m])),
    yanina: (l) => { const v = bellek.get(l) ?? pairs(l, d.L); bellek.set(l, v); return v },
  }
}

/** `undefined`: yükleniyor, `null`: yüklenemedi */
export function useVeri(): Veri | null | undefined {
  const kok = useKok()
  const [veri, setVeri] = useState<Veri | null | undefined>(undefined)
  useEffect(() => {
    let acik = true
    istek ??= oku(kok).catch(() => null)
    void istek.then((v) => { if (acik) setVeri(v) })
    return () => { acik = false }
  }, [kok])
  return veri
}

// ---------- Tarayıcıda saklananlar. Anahtarlar ve biçim eski siteyle aynı: kimsenin listesi kaybolmaz. ----------
const DEGISTI = 'fujix-degisti'
export function kayitOku(anahtar: string): string | null {
  try { return localStorage.getItem(anahtar) } catch { return null }
}
export function kayitYaz(anahtar: string, deger: unknown) {
  try { localStorage.setItem(anahtar, typeof deger === 'string' ? deger : JSON.stringify(deger)) } catch { /* depolama kapalı olabilir */ }
  window.dispatchEvent(new Event(DEGISTI))
}
const dinle = (f: () => void) => {
  window.addEventListener('storage', f)
  window.addEventListener(DEGISTI, f)
  return () => { window.removeEventListener('storage', f); window.removeEventListener(DEGISTI, f) }
}
const useHam = (anahtar: string) => useSyncExternalStore(dinle, () => kayitOku(anahtar), () => null)
const coz = (ham: string | null): unknown => { try { return JSON.parse(ham ?? 'null') } catch { return null } }
const metinler = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x !== '') : [])

/** Alışveriş listesi: lenslerin tam adları */
export function useListe() {
  const ham = useHam('fujix-liste')
  return useMemo(() => {
    const adlar = metinler(coz(ham))
    return {
      adlar,
      var: (l: Lens) => adlar.includes(l.full),
      degis: (l: Lens) => kayitYaz('fujix-liste', adlar.includes(l.full) ? adlar.filter((x) => x !== l.full) : [...adlar, l.full]),
      ekle: (yeni: string[]) => kayitYaz('fujix-liste', [...new Set([...adlar, ...yeni])]),
      bosalt: () => kayitYaz('fujix-liste', []),
    }
  }, [ham])
}

export interface CantaKaydi { m: string[]; l: string[] }
/** Elindeki makineler ve lensler: kimlikler */
export function useCanta() {
  const ham = useHam('fujix-canta')
  return useMemo(() => {
    const o = coz(ham) as Partial<CantaKaydi> | null
    const c: CantaKaydi = { m: metinler(o?.m), l: metinler(o?.l) }
    const yaz = (y: CantaKaydi) => kayitYaz('fujix-canta', { m: [...new Set(y.m)].slice(0, 6), l: [...new Set(y.l)].slice(0, 40) })
    return {
      ...c,
      adet: c.m.length + c.l.length,
      yaz,
      degis: (tur: 'm' | 'l', id: string) => yaz({ ...c, [tur]: c[tur].includes(id) ? c[tur].filter((x) => x !== id) : [...c[tur], id] }),
    }
  }, [ham])
}

/** Adresin `#` bölümü: paylaşılan bağlantılar bununla açılır. */
export const adres = () => new URLSearchParams(location.hash.slice(1))
export const adresYaz = (p: URLSearchParams) => {
  const s = p.toString()
  try { history.replaceState(null, '', s ? `#${s}` : location.pathname + location.search) } catch { /* gömülü önizlemede kapalı olabilir */ }
}

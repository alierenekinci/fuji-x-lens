/** cekirdek.js içindeki hesapların tipleri. */
export interface Satici { s: string; p: number; y?: boolean; oto?: boolean; stok?: boolean; on?: string; url?: string; img?: string }
export interface Indirim { eski: number; yuzde: number; dip: boolean }
export interface Lens {
  i: number; id: string; b: string; n: string; full: string; k: string; sk: string; sr: string
  every: Satici[]; all: Satici[]; sel: Satici[]; t?: string
  s?: { g?: number; d?: string; mf?: number; flt?: number; ois?: boolean; wr?: 'V' | 'B' | 'Y' }
  x: { eg?: string; bl?: number; min?: number; mag?: number; m?: string; ring?: number; yil?: number }
  r: { p?: number; n?: number; k: string; u: string; a?: string[]; e?: string[] } | null
  cat?: string; af: boolean; old: boolean; soon: boolean; p: number | null; out: Satici | null; y: boolean; g: number | null
  a: number; z: number; o: number; e: number; set: boolean; d: Indirim | null; img: Satici | null; mo: string
}
export interface Makine {
  i: number; id: string; n: string; full: string; seri: string; tip: string; yil?: number; st?: string; mp?: number; sensor?: string; boy?: string; islemci?: string
  ibis: number; af?: string; pdaf?: boolean | null; konu?: boolean | null; vf?: string | null; ovf?: boolean; ekran?: string; dokun?: boolean; video?: string; wr?: boolean | null
  g?: number; d?: string; pil?: string; kart?: string; kumanda?: string; not?: string; lens?: string; fps?: number; fpse?: number
  foto?: { f: string; a: string; lic: string; p: string }
  old: boolean; soon: boolean; sabit: boolean; stil: 'dslr' | 'duz'; kucuk: boolean; buyuk: boolean; yuksek: boolean; hizli: boolean; videocu: boolean; eskiAf: boolean
}
export interface Oneri { l: Lens; rol: string; neden: string; ek?: string }
export interface Uyum { p: number; neden: string[]; uyari: string }
export type Gecmis = Record<string, [string, number][]>
export interface Firsat { lens: string; id?: string; fiyat: number; satici: string; neden?: string[] }
export interface UreticiKaydi { u?: string; o?: string; v?: string[] }
export const tl: (n: number) => string
export const low: (s: string) => string
export const url: (u?: string | null) => string
export const nf: (x: number, d?: number) => string
export const rng: (a: number, z: number, u?: string) => string
export const MOTOR: Record<string, [string, string]>
export const USE: Record<string, (l: Lens) => boolean>
export const GOAL: Record<string, [(l: Lens) => boolean, (l: Lens) => number, (l: Lens) => string]>
export const GOALS: string[]
export function load(base?: string): Promise<{ L: Lens[]; firsat: { firsatlar?: Firsat[] }; gecmis: Gecmis; guncel?: string } | null>
export function loadCams(base?: string): Promise<{ M: Makine[]; U: Record<string, UreticiKaydi> }>
export function pairs(l: Lens, L: Lens[]): Oneri[]
export function alts(l: Lens, L: Lens[]): Oneri[]
export interface SetIstegi { butce: number; isler: string[]; elde: string[]; af: boolean; hafif: boolean }
export function sets(s: SetIstegi, L: Lens[]): { setler: { ids: string[]; sum: number; items: { l: Lens; isler: string[]; neden: string }[] }[]; elinde: [string, Lens][]; eksik: [string, number][]; enAz: number }
export function camFit(m: Makine, l: Lens): Uyum
export function camPicks(m: Makine, L: Lens[], o?: { haric?: string[]; isler?: string[]; n?: number }): { is: string; A: (Oneri & { uyari: string })[] }[]
export function bestCams(l: Lens, M: Makine[], n?: number): { m: Makine; f: Uyum }[]
export function camImg(m: Makine, w?: number): string

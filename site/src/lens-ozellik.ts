import { MOTOR, nf, type Lens } from '../cekirdek.js'
import { diyafram } from './parca'

const BILINMIYOR = 'Bilinmiyor'
const NOT: Record<string, string> = {
  'Diyafram yaprağı': 'Çok ve yuvarlak yaprak, arka plandaki ışıkları daha yuvarlak gösterir.',
  'Netleme motoru': 'Lineer ve ses bobini motorlar en hızlı ve sessiz olanlardır; adım motoru da sessizdir, DC motor daha sesli olabilir.',
  'En büyük büyütme': '1x, konunun sensöre gerçek boyunda düşmesi demektir (makro).',
  'En kısık diyafram': 'Kısık diyafram daha çok yeri net gösterir, ışığı azaltır.',
}
const aralik = (l: Lens, f: (x: number) => string) => (l.a === l.z ? f(l.a) : `${f(l.a)} – ${f(l.z)}`)
const gorusAcisi = (f: number) => `${Math.round((2 * Math.atan(28.2 / 2 / f) * 180) / Math.PI)}°`
function neIcin(l: Lens) {
  const { a, z } = l
  if (/Balıkgözü/.test(l.n)) return 'yaratıcı, küresel görüntü'
  const o: string[] = []
  if (a !== z) {
    if (a <= 12) o.push('manzara, mimari, dar iç mekân')
    else if (a <= 20) o.push('gezi ve günlük kullanım')
    if (z >= 50 && a < 70) o.push('portre')
    if (z >= 200) o.push('spor, kuş, uzak konu')
  } else o.push(a <= 14 ? 'manzara, mimari, gece gökyüzü' : a <= 20 ? 'sokak, gezi, iç mekân' : a <= 28 ? 'sokak ve belgesel, ortam içinde insan' : a <= 40 ? 'günlük kullanım, aile, yemek' : a <= 60 ? 'portre ve ayrıntı' : a <= 100 ? 'yakın portre, sahne, konser' : 'kuş, yaban hayatı, spor, havacılık')
  if (/Makro/.test(l.n)) o.push('makro')
  return o.join(', ') || 'gezi'
}

/** Lensin tüm özellikleri: ayrıntı sayfası ve karşılaştırma tablosu aynı satırları kullanır. */
export function lensOzellikleri(l: Lens): { term: string; value: string; note?: string }[] {
  const s = l.s ?? {}, x = l.x
  const r: [string, string][] = [['Netleme', l.af ? 'Otofokus' : 'Manuel'], ['Netleme motoru', l.af ? MOTOR[x.m ?? '']?.[1] || BILINMIYOR : 'Yok, elle netlenir']]
  if (!l.set) {
    const k = (4 / l.o) ** 2
    r.push(['En açık diyafram', diyafram(l)], ['En kısık diyafram', x.min ? `F${x.min}` : BILINMIYOR], ['Diyafram yaprağı', x.bl ? String(x.bl) : BILINMIYOR], ['Diyafram halkası', x.ring === 1 ? 'Var' : x.ring === 0 ? 'Yok' : l.af ? BILINMIYOR : 'Var'],
      ['F4 lense göre ışık', k >= 1.1 ? `${nf(k)} kat fazla` : k > 0.9 ? 'Aynı' : 'Daha az'], ['Optik yapı', x.eg ? `${x.eg.replace('/', ' eleman, ')} grup` : BILINMIYOR], ['Tam kare karşılığı', `${aralik(l, (f) => String(Math.round(f * 1.5)))} mm`],
      ['Görüş açısı', aralik(l, gorusAcisi)], ['En yakın netleme', s.mf ? `${s.mf} cm` : BILINMIYOR], ['En büyük büyütme', x.mag ? `${nf(x.mag, 3)}x` : BILINMIYOR])
  }
  r.push(['Ağırlık', s.g ? `${nf(s.g, 0)} g` : BILINMIYOR])
  if (s.g) r.push(['Küçük gövdede denge', s.g <= 300 ? 'Rahat' : s.g <= 450 ? 'İdare eder, öne biraz ağır basar' : 'Öne ağır basar, büyük gövdeye uygun'])
  r.push(['Çap x boy', s.d ? `${s.d.replace('x', ' x ')} mm` : BILINMIYOR], ['Filtre çapı', s.flt ? `${s.flt} mm` : BILINMIYOR], ['Görüntü sabitleme', s.ois ? 'Lenste var' : 'Lenste yok'],
    ['Hava koruması', s.wr ? { V: 'Var', B: 'Yalnızca bayonette', Y: 'Yok' }[s.wr] : BILINMIYOR], ['Çıkış yılı', x.yil ? String(x.yil) : BILINMIYOR], ['Ne için', neIcin(l)])
  return r.map(([term, value]) => ({ term, value, note: NOT[term] }))
}

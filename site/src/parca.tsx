import { Badge, cn, MediaFrame, MediaItem, Price, ToggleButton, VideoEmbed } from 'avlu-kit'
import type { ReactNode } from 'react'
import { camImg, nf, rng, tl, url, type Lens, type Makine, type Oneri, type UreticiKaydi } from '../cekirdek.js'
import { LensCizim, MakineCizim } from './cizim'
import { Bolum, DisBaglantilar } from './kabuk'
import { useCanta, useKok, useListe } from './veri'

export const diyafram = (l: Lens) => `F${l.o === l.e ? l.o : `${l.o}–${l.e}`}`

export const LensGorsel = ({ l, buyuk, className }: { l: Lens; buyuk?: boolean; className?: string }) => (
  <MediaFrame src={url(l.img?.img)} alt={l.full} eager={buyuk} fallback={<LensCizim l={l} />} className={className} />
)
export const MakineGorsel = ({ m, buyuk, className }: { m: Makine; buyuk?: boolean; className?: string }) => (
  <MediaFrame src={camImg(m, buyuk ? 800 : 400)} alt={m.full} fit={buyuk ? 'contain' : 'cover'} eager={buyuk} title={m.foto ? `Fotoğraf: ${m.foto.a}, ${m.foto.lic}, Wikimedia Commons` : undefined} fallback={<MakineCizim m={m} />} className={className} />
)

export const LensFiyat = ({ l, size }: { l: Lens; size?: 'sm' | 'md' | 'lg' }) =>
  l.p ? <Price size={size} value={tl(l.p)} previous={l.d ? tl(l.d.eski) : undefined} discount={l.d ? `%${l.d.yuzde} indirim` : undefined} /> : <span className="text-small text-ink-2">Satışta değil</span>

/** Öneri kutusu. `onAc` verilirse aynı sayfada açar, yoksa lens sayfasına götürür. */
export function LensKutu({ l, rol, neden, ek, uyari, onAc, className }: Partial<Oneri> & { l: Lens; uyari?: string; onAc?: (l: Lens) => void; className?: string }) {
  const kok = useKok()
  return (
    <MediaItem
      {...(onAc ? { render: <button type="button" onClick={() => onAc(l)} /> } : { href: `${kok || './'}#l=${l.id}` })}
      className={className}
      media={<LensGorsel l={l} className="size-18" />}
      reason={rol}
      title={l.full}
      text={neden && <>{neden}{ek ? `; ${ek}` : ''}.{uyari && <span className="mt-0.5 block text-warn">Dikkat: {uyari}.</span>}</>}
      meta={<LensFiyat l={l} size="sm" />}
    />
  )
}

export function Kutular({ children }: { children: ReactNode }) {
  return <div className="@container"><ul className="grid gap-2.5 @lg:grid-cols-2 @4xl:grid-cols-3">{children}</ul></div>
}
export const OneriKutulari = ({ items, onAc }: { items: (Oneri & { uyari?: string })[]; onAc?: (l: Lens) => void }) => (
  <Kutular>{items.map((x) => <li key={x.l.id + x.rol}><LensKutu {...x} onAc={onAc} className="h-full" /></li>)}</Kutular>
)

const Etiket = ({ children, ana }: { children: ReactNode; ana?: boolean }) => <li><Badge className={cn('rounded-md px-2', ana && 'text-ink')}>{children}</Badge></li>
export const LensEtiketleri = ({ l }: { l: Lens }) => (
  <ul className="flex flex-wrap gap-1">
    <Etiket ana>{rng(l.a, l.z, ' mm')}</Etiket>
    <Etiket ana>{diyafram(l)}</Etiket>
    <Etiket>{l.af ? (l.mo ? `${l.mo} AF` : 'AF') : 'Manuel'}</Etiket>
    {l.x.bl ? <Etiket>{l.x.bl} yaprak</Etiket> : null}
    {l.g ? <Etiket>{nf(l.g, 0)} g</Etiket> : null}
    {l.s?.ois && <Etiket>OIS</Etiket>}
    {l.s?.wr === 'V' && <Etiket>WR</Etiket>}
    {l.old && <Etiket>Eski model</Etiket>}
    {l.soon && <Etiket>Yakında</Etiket>}
  </ul>
)
export const MakineEtiketleri = ({ m }: { m: Makine }) => (
  <ul className="flex flex-wrap gap-1">
    {m.mp ? <Etiket ana>{nf(m.mp)} MP</Etiket> : null}
    <Etiket ana>{m.sabit ? (m.lens || 'Sabit lens').replace(/ \(.*\)/, '') : 'X-mount'}</Etiket>
    {m.ibis ? <Etiket>IBIS {nf(m.ibis)} stop</Etiket> : null}
    <Etiket>{m.ovf ? 'Optik vizör' : m.vf ? 'Vizör' : 'Vizörsüz'}</Etiket>
    {m.wr && <Etiket>WR</Etiket>}
    {m.g ? <Etiket>{nf(m.g, 0)} g</Etiket> : null}
    {m.yil ? <Etiket>{m.yil}</Etiket> : null}
    {m.old && <Etiket>Üretimi bitti</Etiket>}
    {m.soon && <Etiket>Yakında</Etiket>}
  </ul>
)

export function ListeDugmesi({ l, uzun, className }: { l: Lens; uzun?: boolean; className?: string }) {
  const liste = useListe()
  const yazi = uzun ? 'Listeme ekle' : 'Ekle'
  const var_ = liste.var(l)
  return <ToggleButton size={uzun ? 'md' : 'sm'} pressed={var_} onPressedChange={() => liste.degis(l)} pressedLabel="Listemde" label={`${var_ ? 'Listemde' : yazi}: ${l.full}`} className={className}>{yazi}</ToggleButton>
}
export function CantaDugmesi({ tur, id, ad, uzun, className }: { tur: 'm' | 'l'; id: string; ad: string; uzun?: boolean; className?: string }) {
  const canta = useCanta()
  const var_ = canta[tur].includes(id)
  const yazi = uzun ? 'Çantama ekle' : 'Çantama'
  return <ToggleButton size={uzun ? 'md' : 'sm'} pressed={var_} onPressedChange={() => canta.degis(tur, id)} pressedLabel="Çantamda" label={`${var_ ? 'Çantamda' : yazi}: ${ad}`} className={className}>{yazi}</ToggleButton>
}

export function Uretici({ id, ad, U }: { id: string; ad: string; U: Record<string, UreticiKaydi> }) {
  const e = U[id] ?? {}
  const videolar = (e.v ?? []).filter((x) => /^[\w-]{11}$/.test(x))
  return (
    <Bolum baslik="Üreticiden" aciklama={e.u ? undefined : 'Üreticinin bu model için güncel bir ürün sayfası bulunamadı.'}>
      {videolar.map((v) => <VideoEmbed key={v} id={v} title={`${ad} tanıtım videosu`} className="mb-3" />)}
      {videolar.length > 0 && <p className="text-caption text-ink-2">Üreticinin kendi ürün sayfasında yayımladığı video; oynatınca YouTube'dan yüklenir.</p>}
      <DisBaglantilar items={[[url(e.u), 'Resmi ürün sayfası'], [url(e.o), 'Üreticinin örnek fotoğrafları'], [`https://www.youtube.com/results?search_query=${encodeURIComponent(ad)}%20official`, 'Üretici videolarını ara']]} />
    </Bolum>
  )
}

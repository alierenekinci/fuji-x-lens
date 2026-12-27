import { Sheet, Sparkline, SpecList } from 'avlu-kit'
import { useEffect, useState, type ReactNode } from 'react'
import { alts, bestCams, camFit, tl, url, type Lens, type Makine, type Uyum } from '../cekirdek.js'
import { Iris, Kadraj } from './cizim'
import { Bolum, DisBaglantilar } from './kabuk'
import { lensOzellikleri } from './lens-ozellik'
import { CantaDugmesi, LensEtiketleri, LensFiyat, LensGorsel, ListeDugmesi, OneriKutulari, Uretici } from './parca'
import { useCanta, type Veri } from './veri'

const bagla = 'text-accent underline underline-offset-4 hover:text-accent-hover'
const Dis = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noopener" className={bagla}>{children}</a>

export function LensAyrinti({ l, veri, onAc, onKapat }: { l: Lens | null; veri: Veri; onAc: (l: Lens) => void; onKapat: () => void }) {
  // Kapanırken içerik kaybolmasın diye son açılan lens tutulur
  const [son, setSon] = useState(l)
  if (l && l !== son) setSon(l)
  const x = l ?? son
  if (!x) return null
  return (
    <Sheet open={!!l} onOpenChange={(o) => { if (!o) onKapat() }} side="right" size="lg" title={x.full} footer={<><CantaDugmesi tur="l" id={x.id} ad={x.full} uzun className="flex-1 sm:flex-none" /><ListeDugmesi l={x} uzun className="flex-1 sm:flex-none" /></>}>
      <Icerik key={x.id} l={x} veri={veri} onAc={onAc} />
    </Sheet>
  )
}

function Icerik({ l, veri, onAc }: { l: Lens; veri: Veri; onAc: (l: Lens) => void }) {
  const yanina = veri.yanina(l), yerine = alts(l, veri.L)
  return (
    <div className="space-y-10 pb-4">
      <div className="grid gap-5 sm:grid-cols-[14rem_1fr] sm:items-center">
        <div>
          <LensGorsel l={l} buyuk className="aspect-square w-full max-sm:max-h-64" />
          <p className="mt-2 text-caption text-ink-2">{l.img ? <>Görsel: <Dis href={url(l.img.url)}>{l.img.s}</Dis></> : 'Temsili çizim'}</p>
        </div>
        <div className="space-y-3">
          <p className="text-small text-ink-2">{l.b}{l.t ? `, ${l.t}` : ''}</p>
          <p className="text-title-3 font-semibold">{l.n}</p>
          {l.p ? <LensFiyat l={l} size="lg" /> : <p className="text-small text-ink-2">Şu an satışta değil</p>}
          <LensEtiketleri l={l} />
        </div>
      </div>
      <Saticilar l={l} veri={veri} />
      {yanina.length > 0 && <Bolum baslik="Yanına ne alınır"><OneriKutulari items={yanina} onAc={onAc} /></Bolum>}
      {yerine.length > 0 && <Bolum baslik="Yerine ne düşünülür"><OneriKutulari items={yerine} onAc={onAc} /></Bolum>}
      {!l.set && (
        <Bolum baslik="Diyafram ne kadar açılıyor">
          <Iris l={l} />
          <p className="mt-3 text-small text-ink-2">{l.x.bl ? `${l.x.bl} yapraklı diyafram. ` : ''}Çizimdeki açıklıklar birbirine göre gerçek orandadır{l.z !== l.a ? `, ${l.z} mm için` : ''}.</p>
        </Bolum>
      )}
      <Makineler l={l} veri={veri} />
      <Gorusler l={l} />
      <Uretici id={l.id} ad={l.full} U={veri.U} />
      <Bolum baslik="Tüm özellikler"><SpecList items={lensOzellikleri(l)} /></Bolum>
      {!l.set && (
        <Bolum baslik="Kadraj" aciklama="Aynı yerden bakınca lensin ne kadarını gösterdiği.">
          <div className="grid gap-4 sm:grid-cols-2"><Kadraj f={l.a} />{l.z !== l.a && <Kadraj f={l.z} />}</div>
        </Bolum>
      )}
      <Fotograflar l={l} L={veri.L} />
    </div>
  )
}

function Saticilar({ l, veri }: { l: Lens; veri: Veri }) {
  const A = [...l.every].sort((x, y) => Number(x.stok === false) - Number(y.stok === false) || x.p - y.p)
  return (
    <Bolum baslik="Satıcılar">
      {A.length === 0 && <p className="text-small text-ink-2">{l.soon ? 'Bu lens henüz satışa çıkmadı.' : "Bu lensi Türkiye'de satan bir mağaza bulunamadı. Satıcılar düzenli olarak taranıyor."}</p>}
      <ul className="divide-y divide-line">
        {A.map((s) => {
          const gecmis = (veri.gecmis[`${l.id}|${s.s}`] ?? []).map((x) => x[1])
          const enAz = Math.min(...gecmis), enCok = Math.max(...gecmis), yok = s.stok === false
          return (
            <li key={s.s} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 py-3">
              <div className="min-w-0">
                {url(s.url) ? <Dis href={url(s.url)}>{s.s}</Dis> : s.s}
                <p className="text-small text-ink-2">{yok ? 'Stokta yok' : 'Stokta'}, {s.y ? <span className="text-ok">yetkili satıcı</span> : 'yetkisi doğrulanmadı'}{s.oto ? '' : `, elle girildi (${s.on?.slice(8)}.${s.on?.slice(5, 7)}), eskimiş olabilir`}</p>
              </div>
              <p className={yok ? 'text-ink-2 tabular-nums' : 'font-semibold tabular-nums'}>{tl(s.p)}</p>
              {gecmis.length > 1 && (
                <div className="col-span-2 flex flex-wrap items-center gap-x-3 text-caption text-ink-2">
                  <Sparkline values={gecmis} className="h-6 w-28 text-accent" />{enAz === enCok ? `${gecmis.length} okumada sabit` : `en düşük ${tl(enAz)}, en yüksek ${tl(enCok)}`}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </Bolum>
  )
}

function Makineler({ l, veri }: { l: Lens; veri: Veri }) {
  const canta = useCanta()
  if (l.set || !veri.M.length) return null
  const benim = canta.m.map((i) => veri.makine.get(i)).filter((m): m is Makine => !!m && !m.sabit)
  const liste = (A: { m: Makine; f: Uyum }[]) => (
    <ul className="divide-y divide-line">
      {A.map(({ m, f }) => (
        <li key={m.id} className="py-3">
          <a href={`makineler.html#m=${m.id}`} className={bagla}>{m.full}</a>
          <p className="text-small text-ink-2">{[...f.neden, f.uyari && `dikkat: ${f.uyari}`].filter(Boolean).join('; ') || 'Sorunsuz eşleşir'}</p>
        </li>
      ))}
    </ul>
  )
  return (
    <Bolum baslik="Hangi makineye daha uygun" aciklama="Her X-mount gövdeye takılır. Boyut, sabitleme, çözünürlük ve otofokusa göre en iyi eşleştiği güncel gövdeler:">
      {liste(bestCams(l, veri.M))}
      {benim.length > 0 && <><h4 className="mt-5 text-small font-semibold">Çantandaki makinelerle</h4>{liste(benim.map((m) => ({ m, f: camFit(m, l) })))}</>}
    </Bolum>
  )
}

const buyukBas = (s: string) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1)
function Gorusler({ l }: { l: Lens }) {
  const r = l.r, ara = encodeURIComponent(`${l.full} Fuji`)
  const liste = (baslik: string, A: string[] = []) => <div><h4 className="text-small font-semibold">{baslik}</h4><ul className="mt-1.5 list-disc space-y-1 pl-4 text-small marker:text-ink-2">{A.map((t) => <li key={t}>{buyukBas(t)}</li>)}</ul></div>
  return (
    <Bolum baslik="İnceleyenler ne diyor">
      {r?.p ? <p className="mb-4 flex flex-wrap items-baseline gap-x-3"><span className="text-title-3 font-semibold tabular-nums">{r.p}/100</span><span className="text-small text-ink-2">{r.n} incelemeden ağırlıklı puan, {r.k}</span></p> : null}
      {r?.a ? <div className="grid gap-5 sm:grid-cols-2">{liste('Beğenilenler', r.a)}{liste('Eleştirilenler', r.e)}</div> : !r?.p && <p className="text-small text-ink-2">Bu lens için derlenmiş bir inceleme özeti henüz yok.</p>}
      <DisBaglantilar items={[[url(r?.u), r?.p ? 'Tüm incelemeler' : `Kaynak: ${r?.k}`], [`https://www.reddit.com/search/?q=${ara}`, 'Kullanıcı yorumları (Reddit)'], [`https://www.youtube.com/results?search_query=${ara}%20review`, 'Video incelemeler']]} />
    </Bolum>
  )
}

// ---------- Wikimedia Commons'tan örnek fotoğraflar ----------
interface Foto { sayfa: string; src: string; ad: string; w: number; h: number; ceken: string; lisans: string }
interface CommonsSayfa { title: string; imageinfo: { width: number; height: number; url: string; thumburl?: string; thumbwidth: number; thumbheight: number; descriptionurl: string; extmetadata?: Record<string, { value?: string }> }[] }
async function fotoOku(kategori: string): Promise<Foto[]> {
  const q = new URLSearchParams({ action: 'query', format: 'json', origin: '*', generator: 'categorymembers', gcmtitle: `Category:${kategori}`, gcmtype: 'file', gcmlimit: '40', prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: '960', iiextmetadatafilter: 'Artist|LicenseShortName' })
  const j = (await (await fetch(`https://commons.wikimedia.org/w/api.php?${q}`)).json()) as { query: { pages: Record<string, CommonsSayfa> } }
  const duz = (x?: string) => (new DOMParser().parseFromString(x ?? '', 'text/html').body.textContent ?? '').trim().slice(0, 60)
  const P = Object.values(j.query.pages).map((p) => ({ ad: p.title.slice(5).replace(/\.\w+$/, ''), ...p.imageinfo[0]! })).filter((p) => p.width > p.height && p.thumburl && /jpe?g/i.test(p.url))
  const adim = Math.max(1, Math.floor(P.length / 4))
  return P.filter((_, i) => i % adim === 0).slice(0, 4).map((p) => ({ sayfa: url(p.descriptionurl), src: url(p.thumburl), ad: p.ad, w: p.thumbwidth, h: p.thumbheight, ceken: duz(p.extmetadata?.Artist?.value), lisans: duz(p.extmetadata?.LicenseShortName?.value) }))
}
const orta = (l: Lens) => Math.log(Math.sqrt(l.a * l.z))
function Fotograflar({ l, L }: { l: Lens; L: Lens[] }) {
  const kaynak = l.cat ? l : L.filter((x) => x.cat).sort((x, y) => Math.abs(orta(x) - orta(l)) - Math.abs(orta(y) - orta(l)))[0]
  const kategori = kaynak?.cat ?? ''
  const [foto, setFoto] = useState<Foto[] | 'yukleniyor' | 'hata'>('yukleniyor')
  useEffect(() => {
    let acik = true
    fotoOku(kategori).then((f) => { if (acik) setFoto(f) }, () => { if (acik) setFoto('hata') })
    return () => { acik = false }
  }, [kategori])
  return (
    <Bolum baslik="Örnek fotoğraflar" aciklama={l.cat ? 'Bu lensle çekilmiş, açık lisanslı fotoğraflar.' : `Bu lens için açık lisanslı arşiv yok. Benzer açıdaki ${kaynak?.full} ile çekilenler:`}>
      {foto === 'yukleniyor' ? <p className="text-small text-ink-2" role="status">Fotoğraflar yükleniyor.</p>
        : foto === 'hata' ? <p className="text-small text-ink-2">Fotoğraflar burada gösterilemiyor, aşağıdaki galeriden açabilirsin.</p>
        : foto.length === 0 ? <p className="text-small text-ink-2">Bu kategoride uygun fotoğraf yok; galeriden bakabilirsin.</p>
        : (
          <div className="grid gap-4 sm:grid-cols-2">
            {foto.map((f) => (
              <figure key={f.src}>
                <a href={f.sayfa} target="_blank" rel="noopener"><img loading="lazy" src={f.src} alt={f.ad} width={f.w} height={f.h} className="aspect-3/2 w-full rounded-field object-cover" onError={() => setFoto(foto.filter((x) => x !== f))} /></a>
                <figcaption className="mt-1.5 text-caption text-ink-2">{f.ceken}, {f.lisans}</figcaption>
              </figure>
            ))}
          </div>
        )}
      <DisBaglantilar items={[[`https://commons.wikimedia.org/wiki/Category:${encodeURIComponent(kategori.replace(/ /g, '_'))}`, 'Wikimedia Commons galerisi'], [`https://www.flickr.com/search/?text=${encodeURIComponent(l.full.replace(/ (Air|EVO|Pro|II|WR|Makro|set)\b/g, ''))}`, "Flickr'da ara"]]} />
    </Bolum>
  )
}

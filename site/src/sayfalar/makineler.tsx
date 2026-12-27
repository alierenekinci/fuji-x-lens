import { Button, ChipGroup, EmptyState, Segmented, Select, Sheet, SpecList, TextLink } from 'avlu-kit'
import { useEffect, useMemo, useState } from 'react'
import { camPicks, nf, url, type Makine } from '../../cekirdek.js'
import { Baslik, Bolum, Kabuk, Yuklenemedi, Yukleniyor } from '../kabuk'
import { CantaDugmesi, MakineEtiketleri, MakineGorsel, OneriKutulari, Uretici } from '../parca'
import { adres, adresYaz, kayitOku, kayitYaz, useVeri, type Veri } from '../veri'

const OZ: Record<string, (m: Makine) => boolean> = {
  'Gövde içi sabitleme': (m) => m.ibis > 0, 'Hava korumalı': (m) => !!m.wr, Vizörlü: (m) => !!m.vf || !!m.ovf, 'Optik vizör': (m) => !!m.ovf, 'Konu algılama': (m) => !!m.konu,
  '40 MP': (m) => m.yuksek, 'Küçük gövde': (m) => m.kucuk, 'Klasik kadranlar': (m) => m.kumanda === 'klasik',
}
const TUR: Record<string, (m: Makine) => boolean> = { 'Lens değiştirilebilir': (m) => !m.sabit, 'Sabit lensli': (m) => m.sabit }
const SIRALAR = [{ value: 'y', label: 'Önce yeni' }, { value: 'e', label: 'Önce eski' }, { value: 'g', label: 'En hafif' }, { value: 'mp', label: 'En yüksek çözünürlük' }, { value: 'ad', label: 'Ada göre' }] as const
type Sira = (typeof SIRALAR)[number]['value']
const KARSILASTIR: Record<Sira, (a: Makine, b: Makine) => number> = {
  y: (a, b) => (b.yil || 0) - (a.yil || 0), e: (a, b) => (a.yil || 0) - (b.yil || 0), g: (a, b) => (a.g || 1e4) - (b.g || 1e4), mp: (a, b) => (b.mp || 0) - (a.mp || 0) || (b.yil || 0) - (a.yil || 0), ad: (a, b) => a.n.localeCompare(b.n, 'tr', { numeric: true }),
}
interface Suzgec { hep: boolean; tur: string; seri: string[]; oz: string[] }
function ilkSuzgec(): Suzgec {
  try {
    const o = JSON.parse(kayitOku('fujix-makine') ?? 'null') as Partial<Suzgec> | null
    if (o) return { hep: !!o.hep, tur: Object.hasOwn(TUR, String(o.tur)) ? String(o.tur) : '', seri: Array.isArray(o.seri) ? o.seri : [], oz: Array.isArray(o.oz) ? o.oz.filter((x) => Object.hasOwn(OZ, x)) : [] }
  } catch { /* bozuk kayıt: baştan başla */ }
  return { hep: false, tur: '', seri: [], oz: [] }
}

export default function Makineler() {
  const veri = useVeri()
  const M = veri?.M ?? []
  return (
    <Kabuk sayfa="makineler" genis>
      <Baslik giris={!veri ? (veri === null ? undefined : 'Makineler yükleniyor.') : `${M.length} Fujifilm X makinesi: ${M.filter((m) => !m.sabit).length} lens değiştirilebilir gövde ve ${M.filter((m) => m.sabit).length} sabit lensli model. ${M.filter((m) => !m.old).length} tanesi güncel. Bir makineye dokun, ona daha uygun lensleri ve üreticinin içeriğini gör.`}>Fuji X makineleri</Baslik>
      {veri === undefined ? <Yukleniyor /> : !veri || !M.length ? <Yuklenemedi /> : <Liste veri={veri} />}
      <p className="mt-14 max-w-read border-t border-line pt-6 text-small text-ink-2">Her Fujifilm X-mount lens her X-mount gövdeye takılır. "Daha uygun lensler" gövdenin boyutuna, sabitlemesine, çözünürlüğüne, otofokusuna ve hava korumasına göre sıralanır. Teknik veriler Fujifilm'in ürün sayfalarından ve bilinen kaynaklardan derlendi; emin olunamayan alan "Bilinmiyor" yazar. Makine fotoğrafları Wikimedia Commons'taki açık lisanslı fotoğraflardır; çekeni ve lisansı her makinenin sayfasında yazar. Fotoğrafı olmayan modeller temsili çizimle gösterilir.</p>
    </Kabuk>
  )
}

function Liste({ veri }: { veri: Veri }) {
  const { M, L } = veri
  const [S, setS] = useState(ilkSuzgec)
  const [sira, setSira] = useState<Sira>('y')
  const [acikId, setAcikId] = useState(() => adres().get('m'))
  const acik = (acikId && veri.makine.get(acikId)) || null
  const oneriler = useMemo(() => new Map(M.filter((m) => !m.sabit).map((m) => [m.id, camPicks(m, L, { n: 2 })])), [M, L])
  useEffect(() => { kayitYaz('fujix-makine', S) }, [S])
  useEffect(() => { adresYaz(new URLSearchParams(acik ? { m: acik.id } : {})) }, [acik])
  useEffect(() => {
    const degisti = () => setAcikId(adres().get('m'))
    window.addEventListener('hashchange', degisti)
    return () => window.removeEventListener('hashchange', degisti)
  }, [])

  const gecer = (m: Makine, haric?: keyof Suzgec) => (haric === 'hep' || S.hep || !m.old) && (haric === 'tur' || !S.tur || TUR[S.tur]!(m)) && (haric === 'seri' || !S.seri.length || S.seri.includes(m.seri)) && (haric === 'oz' || S.oz.every((x) => OZ[x]!(m)))
  const say = (f: (m: Makine) => boolean, haric?: keyof Suzgec) => M.filter((m) => gecer(m, haric) && f(m)).length
  const V = M.filter((m) => gecer(m)).sort(KARSILASTIR[sira])
  const ilkOneri = (m: Makine) => {
    const P = oneriler.get(m.id) ?? [], is = m.hizli ? 'Spor ve doğa' : m.videocu && m.buyuk ? 'Video' : m.kucuk ? 'Sokak ve günlük' : 'Portre'
    const g = P.find((x) => x.is === is) ?? P[0]
    return g?.A[0] && { is: g.is, l: g.A[0].l }
  }
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-6 lg:grid-cols-[auto_1fr_1fr]">
        <ChipGroup legend="Tür" scroll multiple={false} items={Object.keys(TUR).map((t) => ({ value: t, label: t, count: say(TUR[t]!, 'tur') }))} value={S.tur ? [S.tur] : []} onValueChange={(v) => setS({ ...S, tur: v[0] ?? '' })} />
        <ChipGroup legend="Seri" scroll multiple items={[...new Set(M.map((m) => m.seri))].map((s) => ({ value: s, label: s, count: say((m) => m.seri === s, 'seri') }))} value={S.seri} onValueChange={(seri) => setS({ ...S, seri })} />
        <ChipGroup legend="Özellik" scroll multiple items={Object.keys(OZ).map((o) => ({ value: o, label: o, count: S.oz.includes(o) ? say(OZ[o]!) : say(OZ[o]!, 'oz') }))} value={S.oz} onValueChange={(oz) => setS({ ...S, oz })} />
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Segmented label="Hangi makineler" value={S.hep ? '1' : '0'} onValueChange={(v) => setS({ ...S, hep: v === '1' })} items={[{ value: '0', label: 'Güncel', count: say((m) => !m.old, 'hep') }, { value: '1', label: 'Tümü', count: say(() => true, 'hep') }]} />
        <p aria-live="polite" className="text-small text-ink-2">{V.length > 0 && `${V.length} makine`}</p>
        <div className="flex items-center gap-2 text-small text-ink-2 sm:ml-auto"><span aria-hidden>Sırala</span><Select aria-label="Sırala" options={[...SIRALAR]} value={sira} onValueChange={setSira} className="w-52" /></div>
      </div>
      {V.length === 0 ? <EmptyState title="Bu seçime uyan makine yok" action={<Button variant="outline" onClick={() => setS({ hep: true, tur: '', seri: [], oz: [] })}>Tümünü göster</Button>}>Bir filtreyi kaldır ya da üretimi bitenleri de göster.</EmptyState> : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {V.map((m) => {
            const o = ilkOneri(m)
            return (
              <article key={m.id} className="relative flex flex-col overflow-hidden rounded-panel border border-line bg-surface transition-colors hover:border-line-strong">
                <MakineGorsel m={m} className="aspect-3/2 w-full rounded-none" />
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div>
                    <h2 className="text-lead font-semibold">
                      <button type="button" onClick={() => setAcikId(m.id)} className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-panel focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent">{m.n}</button>
                    </h2>
                    <p className="mt-0.5 text-small text-ink-2">{[`${m.seri} serisi${m.sabit ? ', sabit lens' : ''}`, m.sensor, m.islemci].filter(Boolean).join(', ')}</p>
                  </div>
                  <MakineEtiketleri m={m} />
                  {m.not && <p className="text-small text-ink-2">{m.not}</p>}
                  <div className="mt-auto flex items-end justify-between gap-3 pt-1">
                    <p className="text-small text-ink-2">{m.sabit ? <>Lensi: <b className="font-medium text-ink">{m.lens || 'sabit lens'}</b></> : o && <>{o.is} için: <b className="font-medium text-ink">{o.l.full}</b></>}</p>
                    <CantaDugmesi tur="m" id={m.id} ad={m.full} className="relative z-1 shrink-0" />
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
      <MakineAyrinti m={acik} veri={veri} oneriler={oneriler} onKapat={() => setAcikId(null)} />
    </>
  )
}

const B = 'Bilinmiyor'
const varYok = (v: boolean | null | undefined, evet = 'Var') => (v == null ? B : v ? evet : 'Yok')
function ozellikler(m: Makine): { term: string; value: string }[] {
  const r: [string, string | number | undefined][] = [
    ['Tür', m.sabit ? 'Sabit lensli' : 'Lens değiştirilebilir (X-mount)'], ...(m.sabit ? ([['Lens', m.lens]] as [string, string | undefined][]) : []), ['Çıkış yılı', m.yil], ['Sensör', [m.mp && `${nf(m.mp)} MP`, m.sensor, m.boy].filter(Boolean).join(', ')], ['İşlemci', m.islemci],
    ['Gövde içi sabitleme', m.ibis ? `${nf(m.ibis)} stop` : m.ibis === 0 ? 'Yok' : B], ['Otofokus', m.af], ['Faz algılama', varYok(m.pdaf)], ['Konu algılama', varYok(m.konu, 'Var (yapay zekâ)')], ['Vizör', m.vf === null ? 'Yok' : m.vf], ['Ekran', (m.ekran || B) + (m.dokun ? ', dokunmatik' : '')],
    ['Seri çekim', m.fps ? `${nf(m.fps)} kare/sn mekanik${m.fpse ? `, ${nf(m.fpse)} elektronik` : ''}` : m.fpse ? `${nf(m.fpse)} kare/sn elektronik` : B], ['Video', m.video], ['Hava koruması', varYok(m.wr)],
    ['Kumandalar', { klasik: 'Enstantane ve ISO kadranı', karma: 'Enstantane kadranı', psam: 'Mod kadranı (PASM)' }[m.kumanda ?? '']], ['Ağırlık', m.g ? `${nf(m.g, 0)} g (pil ve kartla)` : B], ['Boyut', m.d ? `${m.d.replace(/x/g, ' x ')} mm` : B], ['Pil', m.pil], ['Kart', m.kart],
  ]
  return r.map(([term, value]) => ({ term, value: value ? String(value) : B }))
}

function MakineAyrinti({ m, veri, oneriler, onKapat }: { m: Makine | null; veri: Veri; oneriler: Map<string, ReturnType<typeof camPicks>>; onKapat: () => void }) {
  const [son, setSon] = useState(m)
  if (m && m !== son) setSon(m)
  const x = m ?? son
  if (!x) return null
  const P = oneriler.get(x.id) ?? []
  return (
    <Sheet open={!!m} onOpenChange={(o) => { if (!o) onKapat() }} side="right" size="lg" title={x.full} footer={<CantaDugmesi tur="m" id={x.id} ad={x.full} uzun className="flex-1 sm:flex-none" />}>
      <div key={x.id} className="space-y-10 pb-4">
        <div>
          <MakineGorsel m={x} buyuk className="aspect-3/2 w-full" />
          <p className="mt-2 text-caption text-ink-2">{x.foto ? <>Fotoğraf: <a href={url(x.foto.p)} target="_blank" rel="noopener" className="underline underline-offset-4 hover:text-ink">{x.foto.a || 'Wikimedia Commons'}</a>, {x.foto.lic}, Wikimedia Commons</> : 'Temsili çizim'}</p>
          <p className="mt-6 text-small text-ink-2">Fujifilm, {x.seri} serisi</p>
          <p className="mb-3 text-title-3 font-semibold">{x.n}</p>
          <MakineEtiketleri m={x} />
          {x.not && <p className="mt-3 max-w-read text-body">{x.not}</p>}
        </div>
        {!x.sabit && (
          <Bolum baslik="Bu makineye daha uygun lensler" aciklama={`Tüm X-mount lensler bu gövdeye takılır. Burada ${x.n} gövdesinin boyutuna, sabitlemesine, çözünürlüğüne ve otofokusuna en iyi eşleşenler var.`}>
            {P.length ? <div className="space-y-5">{P.map((g) => <div key={g.is}><h4 className="mb-2 text-small font-semibold">{g.is}</h4><OneriKutulari items={g.A.map((o) => ({ ...o, rol: '' }))} /></div>)}</div> : <p className="text-small text-ink-2">Fiyat verisi yüklenemedi.</p>}
            <p className="mt-4 text-small"><TextLink href="cantam.html">Çantama göre öneri al</TextLink></p>
          </Bolum>
        )}
        <Bolum baslik="Tüm özellikler"><SpecList items={ozellikler(x)} /></Bolum>
        <Uretici id={x.id} ad={x.full} U={veri.U} />
      </div>
    </Sheet>
  )
}

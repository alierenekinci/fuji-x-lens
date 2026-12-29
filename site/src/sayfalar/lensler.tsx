import { ActionBar, ActiveFilters, Badge, Button, ChipGroup, DataTable, EmptyState, Field, FilterPanel, HeatMatrix, Input, MediaItem, Rail, Segmented, Select, type Column } from 'avlu-kit'
import { ChevronDown, LayoutGrid, SlidersHorizontal, Table2 } from 'lucide-react'
import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { low, MOTOR, nf, rng, tl, USE, type Lens } from '../../cekirdek.js'
import { Sahne } from '../cizim'
import { Baslik, Kabuk, Yuklenemedi, Yukleniyor } from '../kabuk'
import { LensAyrinti } from '../lens-ayrinti'
import { listeyeEk, Listem } from '../listem'
import { diyafram, LensEtiketleri, LensFiyat, LensGorsel, LensKutu, ListeDugmesi } from '../parca'
import { adreseYaz, adrestenOku, AP, bos, COLS, diziYaz, FE, gecer, GRUPLAR, grupla, INDIRIMDE, KARSILASTIR, matris, MOTORLAR, ROWS, say, seciliSuzgecler, SIRALAR, temizle, TURLER, WT, type DiziAlani, type Grup, type Sira, type Suzgec, type TekAlan } from '../suzgec'
import { adres, adresYaz, kayitOku, kayitYaz, useListe, useVeri, type Veri } from '../veri'

export default function Lensler() {
  const veri = useVeri()
  const liste = useListe()
  const [listeAcik, setListeAcik] = useState(false)
  const secili = veri ? veri.L.filter((l) => liste.var(l)) : []
  return (
    <Kabuk sayfa="lensler" genis
      ek={<Button size="sm" variant="outline" className="border-line" aria-haspopup="dialog" onClick={() => setListeAcik(true)}>Listem {secili.length > 0 && <Badge tone="accent" className="-mr-1.5 min-w-6 justify-center px-1.5 tabular-nums">{secili.length}</Badge>}</Button>}
      alt={secili.length > 0 && <ActionBar><span className="text-small">{secili.length} lens, <b className="font-semibold tabular-nums">{tl(secili.reduce((a, l) => a + (l.p ?? 0), 0))}</b></span><Button size="sm" onClick={() => setListeAcik(true)}>Listemi aç</Button></ActionBar>}
    >
      <Sahne />
      <Baslik giris={veri ? <Ozet veri={veri} /> : veri === null ? undefined : 'Lensler yükleniyor.'}>Fuji X lensleri ve Türkiye'deki en uygun fiyatları</Baslik>
      {veri === null ? <Yuklenemedi /> : !veri ? <Yukleniyor /> : <Rehber veri={veri} secili={secili} listeAcik={listeAcik} setListeAcik={setListeAcik} />}
      <Bilgi />
    </Kabuk>
  )
}

function Ozet({ veri }: { veri: Veri }) {
  const satici = new Set(veri.L.flatMap((l) => l.every.map((s) => s.s))).size
  const ne = veri.guncel ? new Date(veri.guncel).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : ''
  return <>{veri.L.length} X-mount lensin {veri.L.filter((l) => l.p).length} tanesi şu an satışta. Fiyatlar {satici} satıcıdan günde üç kez okunur{ne && `; son okuma ${ne}`}.</>
}

const BASLANGIC = [['viltrox-35mm-f1-7-air', 'Uygun fiyatlı ilk sabit odak; iç mekân ve günlük kullanım'], ['viltrox-56mm-f1-7-air', 'Portreye uygun fiyatlı giriş'], ['sigma-18-50mm-f2-8', 'Küçük ve aydınlık genel amaçlı zoom'], ['fujifilm-xf-70-300mm-f4-5-6', 'Spor, kuş ve uzak çekim']] as const

function ilkSuzgec(): Suzgec {
  const p = adres()
  p.delete('l')
  if ([...p].length) return adrestenOku(p)
  try { return { ...temizle(JSON.parse(kayitOku('fujix-filtre') ?? 'null')), q: '' } } catch { return bos() }
}
const bin = (p: number) => `${(p / 1000).toLocaleString('tr-TR', { maximumFractionDigits: p < 1e5 ? 1 : 0 })} bin`

function Rehber({ veri, secili, listeAcik, setListeAcik }: { veri: Veri; secili: Lens[]; listeAcik: boolean; setListeAcik: (o: boolean) => void }) {
  const { L } = veri
  const [S, setS] = useState(ilkSuzgec)
  const [acikId, setAcikId] = useState(() => adres().get('l'))
  const [gorunum, setGorunum] = useState<'kart' | 'tablo'>(() => (kayitOku('fujix-gorunum') === 'tablo' ? 'tablo' : 'kart'))
  const [sira, setSira] = useState<Sira>('o')
  const [grup, setGrup] = useState<Grup>('yok')
  const [adet, setAdet] = useState(24)
  const [panel, setPanel] = useState(false)
  const sonuc = useRef<HTMLDivElement>(null)
  const arama = useRef<HTMLInputElement>(null)
  // Yazarken alan takılmasın: liste ve sayımlar bir adım geriden gelir
  const D = useDeferredValue(S)
  const acik = (acikId && veri.lens.get(acikId)) || null

  const degis = (f: (s: Suzgec) => Suzgec) => { setS(f); setAdet(24) }
  const ac = (l: Lens) => { setListeAcik(false); setAcikId(l.id) }

  useEffect(() => { kayitYaz('fujix-filtre', D) }, [D])
  useEffect(() => { const p = adreseYaz(D); if (acik) p.set('l', acik.id); adresYaz(p) }, [D, acik])
  useEffect(() => {
    const degisti = () => { const p = adres(); setAcikId(p.get('l')); p.delete('l'); if ([...p].length) { setS(adrestenOku(p)); setAdet(24) } }
    window.addEventListener('hashchange', degisti)
    return () => window.removeEventListener('hashchange', degisti)
  }, [])

  const V = useMemo(() => L.filter((l) => gecer(l, D)).sort(KARSILASTIR[sira]), [L, D, sira])
  const etkin = seciliSuzgecler(S)
  const panelde = etkin.filter((x) => x.id !== 'm' && x.id !== 'use').length
  const indirimde = S.fe.includes(INDIRIMDE)
  const temel = { ...D, fe: D.fe.filter((x) => x !== INDIRIMDE) }
  const hangisi = (v: string) => degis((s) => ({ ...s, all: v === '1', fe: [...s.fe.filter((x) => x !== INDIRIMDE), ...(v === 'ind' ? [INDIRIMDE] : [])] }))
  const sonucaGit = () => sonuc.current?.scrollIntoView({ block: 'start' })
  const ek = listeyeEk(secili, veri)
  const sade = !etkin.length && !indirimde && !S.q && grup === 'yok' && gorunum === 'kart'

  return (
    <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[22rem_minmax(0,1fr)] xl:grid-cols-[24rem_minmax(0,1fr)]">
      <aside aria-label="Süzme" className="min-w-0 space-y-8">
        <Matris L={L} S={D} degis={degis} sayi={V.length} git={sonucaGit} />
        <FilterPanel title="Filtreler" open={panel} onOpenChange={setPanel} clearLabel="Temizle" resultLabel={`${V.length} lensi göster`} onClear={() => degis((s) => ({ ...bos(), all: s.all, q: s.q, use: s.use, mc: s.mc, mr: s.mr }))}>
          <Suzgecler L={L} S={S} D={D} degis={degis} />
        </FilterPanel>
      </aside>

      <div ref={sonuc} className="min-w-0 scroll-mt-4 space-y-6">
        <div className="space-y-3">
          <div className="flex gap-2">
            <Input ref={arama} type="search" aria-label="Lens, marka veya satıcı ara" placeholder="Lens, marka veya satıcı ara" autoComplete="off" className="min-w-0 flex-1" value={S.q} onChange={(e) => { const q = e.currentTarget.value; degis((s) => ({ ...s, q })) }} />
            <Button variant="outline" className="lg:hidden" aria-expanded={panel} onClick={() => setPanel(true)}><SlidersHorizontal aria-hidden />Filtreler{panelde > 0 && <Badge tone="accent" className="px-1.5">{panelde}</Badge>}</Button>
          </div>
          <TekSecim alan="use" legend="Ne çekeceksin?" gizli kaydir S={S} degis={degis} items={Object.keys(USE).map((u) => ({ value: u, label: u, count: say(L, D, USE[u]!, 'use') }))} />
          <ActiveFilters items={etkin.map((x) => ({ id: x.id, label: x.yazi, onRemove: () => degis(x.kaldir) }))} onClear={() => degis((s) => ({ ...bos(), all: s.all, q: s.q }))} />
        </div>

        {veri.firsatlar.length > 0 && (
          <section aria-labelledby="firsat">
            <h2 id="firsat" className="text-lead font-semibold">Şu anki fırsatlar</h2>
            <p className="mt-0.5 mb-3 text-small text-ink-2">Satıcının son 30 gündeki olağan fiyatından belirgin şekilde ucuz.</p>
            <Rail aria-label="Şu anki fırsatlar">
              {veri.firsatlar.map((f) => {
                const l = L.find((x) => x.full === f.lens || x.id === f.id)
                return l && <li key={f.lens + f.satici}><MediaItem render={<button type="button" onClick={() => ac(l)} />} className="h-full" media={<LensGorsel l={l} className="size-18" />} title={f.lens} text={`${f.satici}. ${(f.neden ?? []).join('; ')}.`} meta={<span className="font-semibold tabular-nums">{tl(f.fiyat)}</span>} /></li>
              })}
            </Rail>
          </section>
        )}
        {sade && (
          <section aria-labelledby="oneri">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
              <h2 id="oneri" className="text-lead font-semibold">{ek.length ? 'Listendekilerin yanına' : 'Nereden başlamalı'}</h2>
              <a href="oneri.html" className="avlu-hit text-small text-accent underline underline-offset-4 hover:text-accent-hover">Bütçene göre set öner</a>
            </div>
            <Rail aria-label={ek.length ? 'Listendekilerin yanına' : 'Nereden başlamalı'}>
              {ek.length ? ek.map((x) => <li key={x.l.id}><LensKutu {...x} onAc={ac} className="h-full" /></li>) : BASLANGIC.map(([id, neden]) => { const l = veri.lens.get(id); return l && <li key={id}><LensKutu l={l} neden={neden} onAc={ac} className="h-full" /></li> })}
            </Rail>
          </section>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Segmented label="Hangi lensler" value={indirimde ? 'ind' : S.all ? '1' : '0'} onValueChange={hangisi} items={[
            { value: '0', label: 'Satışta', count: say(L, temel, (l) => l.p != null, 'sale') }, { value: '1', label: 'Tümü', count: say(L, temel, () => true, 'sale') }, { value: 'ind', label: INDIRIMDE, count: say(L, temel, (l) => !!l.d, 'sale') }]} />
          <Segmented label="Görünüm" value={gorunum} onValueChange={(v) => { setGorunum(v); kayitYaz('fujix-gorunum', v) }} items={[{ value: 'kart', label: 'Kart görünümü', icon: <LayoutGrid /> }, { value: 'tablo', label: 'Tüm özellikler tablosu', icon: <Table2 /> }]} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="text-small text-ink-2">{V.length > 0 && `${V.length} lens${S.all ? `, ${V.filter((l) => l.p).length} tanesi satışta` : ''}`}</p>
          <div className="flex gap-2 max-sm:w-full">
            <Etiketli yazi="Sırala"><Select aria-label="Sırala" options={[...SIRALAR]} value={sira} onValueChange={(v) => { setSira(v); setAdet(24) }} className="w-full sm:w-40" /></Etiketli>
            <Etiketli yazi="Grupla"><Select aria-label="Grupla" options={[...GRUPLAR]} value={grup} onValueChange={(v) => { setGrup(v); setAdet(24) }} className="w-full sm:w-36" /></Etiketli>
          </div>
        </div>

        {V.length === 0 ? (
          indirimde && !L.some((l) => l.d) ? <EmptyState title="Şu an gerçek bir indirim yok" action={<Button variant="outline" onClick={() => hangisi('0')}>Satıştakileri göster</Button>}>Hiçbir satıcının fiyatı, kendi son 30 günlük olağan fiyatının altına inmemiş. Fiyatlar günde üç kez okunuyor; düşen olursa burada ve kartında görünür.</EmptyState>
            : !S.all && say(L, D, () => true, 'sale') ? <EmptyState title="Bu seçime uyan lens yok" action={<Button variant="outline" onClick={() => degis((s) => ({ ...s, all: true }))}>Tümünü göster</Button>}>Satışta olmayanlar da dahil edilirse sonuç çıkıyor.</EmptyState>
            : <EmptyState title="Bu seçime uyan lens yok" action={S.q ? <Button variant="outline" onClick={() => { degis((s) => ({ ...s, q: '' })); arama.current?.focus() }}>Aramayı temizle</Button> : etkin.length > 0 && <Button variant="outline" onClick={() => degis((s) => ({ ...bos(), all: s.all }))}>Filtreleri kaldır</Button>}>Bir filtreyi kaldırmayı ya da aramayı kısaltmayı dene.</EmptyState>
        ) : gorunum === 'tablo' ? <TumTablo V={V} ac={ac} /> : <Kartlar V={V} grup={grup} adet={adet} dahaFazla={() => setAdet((n) => n + 40)} veri={veri} ac={ac} />}
      </div>
      <LensAyrinti l={acik} veri={veri} onAc={ac} onKapat={() => setAcikId(null)} />
      <Listem open={listeAcik} onOpenChange={setListeAcik} secili={secili} veri={veri} onAc={ac} />
    </div>
  )
}

const Etiketli = ({ yazi, children }: { yazi: string; children: ReactNode }) => <div className="flex min-w-0 items-center gap-2 text-small text-ink-2 max-sm:flex-1 max-sm:flex-col max-sm:items-stretch max-sm:gap-1"><span aria-hidden>{yazi}</span>{children}</div>

type Degis = (f: (s: Suzgec) => Suzgec) => void
type Cip = { value: string; label: string; count: number }
const TekSecim = ({ alan, legend, gizli, kaydir, S, degis, items }: { alan: TekAlan; legend: string; gizli?: boolean; kaydir?: boolean; S: Suzgec; degis: Degis; items: Cip[] }) => (
  <ChipGroup legend={legend} hideLegend={gizli} scroll={kaydir} multiple={false} items={items} value={S[alan] ? [S[alan]] : []} onValueChange={(v) => degis((s) => ({ ...s, [alan]: v[0] ?? '' }))} />
)
const CokSecim = ({ alan, legend, S, degis, items }: { alan: DiziAlani; legend: string; S: Suzgec; degis: Degis; items: Cip[] }) => (
  // Başka grupta duran seçimler (diğer markanın serileri, İndirimde) korunur
  <ChipGroup legend={legend} multiple items={items} value={S[alan].filter((x) => items.some((i) => i.value === x))} onValueChange={(v) => degis((s) => diziYaz(s, alan, [...s[alan].filter((x) => !items.some((i) => i.value === x)), ...v]))} />
)

function Matris({ L, S, degis, sayi, git }: { L: Lens[]; S: Suzgec; degis: Degis; sayi: number; git: () => void }) {
  const hucreler = useMemo(() => matris(L, S), [L, S])
  const secim = { row: S.mr === '' ? null : +S.mr, column: S.mc === '' ? null : +S.mc }
  return (
    <section aria-labelledby="matris">
      <h2 id="matris" className="text-lead font-semibold">Lens matrisi</h2>
      <p className="mt-1 mb-3 text-small text-ink-2">Bir kutuya dokun: o odak aralığında ve o kadar aydınlık lensler listelenir.</p>
      <HeatMatrix label="Odak aralığı ve en açık diyaframa göre lens sayıları" corner="Diyafram" columns={COLS.map((c) => ({ label: c[0], hint: c[1] }))} rows={ROWS.map((r) => ({ label: r[0], name: r[1] }))}
        cells={hucreler.map((r) => r.map((h) => h && { value: h.adet, note: h.enUcuz ? bin(h.enUcuz) : 'fiyat yok', description: h.enUcuz ? 'lens sayısı ve en ucuz fiyat' : 'lens sayısı' }))}
        selection={secim} onSelectionChange={(s) => degis((x) => ({ ...x, mr: s.row === null ? '' : String(s.row), mc: s.column === null ? '' : String(s.column) }))} />
      <div className="mt-2 flex min-h-9 flex-wrap items-center justify-between gap-x-4 text-caption text-ink-2">Zoomlar kapsadıkları her aralıkta sayılır.{(S.mc || S.mr) && <Button variant="soft" size="sm" className="lg:hidden" onClick={git}>{sayi} lensi gör</Button>}</div>
    </section>
  )
}

function Suzgecler({ L, S, D, degis }: { L: Lens[]; S: Suzgec; D: Suzgec; degis: Degis }) {
  const alt = (alan: 'sr' | 'sk', ust: string, legend: string, f: (l: Lens) => string, haric: ['b', 'sr'] | ['k', 'sk']) => {
    const uyar = (l: Lens) => (alan === 'sr' ? l.b : l.k) === ust
    const A = [...new Set(L.filter((l) => uyar(l) && f(l)).map(f))]
    return A.length > 1 && <CokSecim key={ust} alan={alan} legend={legend} S={S} degis={degis} items={A.map((x) => ({ value: `${ust}|${x}`, label: x, count: say(L, D, (l) => uyar(l) && f(l) === x, ...haric) }))} />
  }
  const markalar = [...new Set(L.map((l) => l.b))].map((b) => ({ value: b, label: b, count: say(L, D, (l) => l.b === b, 'b', 'sr') })).sort((x, y) => y.count - x.count || x.value.localeCompare(y.value, 'tr'))
  const sayiAlani = (k: 'p0' | 'p1' | 'f0' | 'f1', label: string, min: number, step?: number) => (
    <Field label={label}><Input type="number" inputMode="numeric" min={min} step={step} value={S[k]} onChange={(e) => { const v = e.currentTarget.value.replace(/\D/g, ''); degis((s) => ({ ...s, [k]: v })) }} /></Field>
  )
  return (
    <>
      <CokSecim alan="b" legend="Marka" S={S} degis={degis} items={markalar} />
      {S.b.map((b) => alt('sr', b, `${b} serileri`, (l) => l.sr, ['b', 'sr']))}
      <CokSecim alan="k" legend="Tür" S={S} degis={degis} items={TURLER.map((k) => ({ value: k, label: k, count: say(L, D, (l) => l.k === k, 'k', 'sk') }))} />
      {S.k.map((k) => alt('sk', k, `${k} alt türleri`, (l) => l.sk, ['k', 'sk']))}
      <TekSecim alan="fo" legend="Netleme" S={S} degis={degis} items={['Otofokus', 'Manuel'].map((v) => ({ value: v, label: v, count: say(L, D, (l) => l.af === (v === 'Otofokus'), 'fo') }))} />
      <CokSecim alan="mo" legend="Netleme motoru" S={S} degis={degis} items={MOTORLAR.map(([v, t]) => ({ value: v, label: t, count: say(L, D, (l) => l.mo === v, 'mo') }))} />
      <TekSecim alan="ap" legend="En açık diyafram" S={S} degis={degis} items={Object.keys(AP).map((v) => ({ value: v, label: v, count: say(L, D, (l) => l.o <= AP[v]!, 'ap') }))} />
      <fieldset><legend className="mb-2 text-small font-semibold">Fiyat</legend><div className="grid grid-cols-2 gap-3">{sayiAlani('p0', 'En az (TL)', 0, 1000)}{sayiAlani('p1', 'En çok (TL)', 0, 1000)}</div></fieldset>
      <fieldset><legend className="mb-2 text-small font-semibold">Odak uzaklığı</legend><div className="grid grid-cols-2 gap-3">{sayiAlani('f0', 'En az (mm)', 4)}{sayiAlani('f1', 'En çok (mm)', 4)}</div></fieldset>
      <TekSecim alan="wt" legend="Ağırlık" S={S} degis={degis} items={Object.keys(WT).map((v) => ({ value: v, label: v, count: say(L, D, (l) => !!l.g && l.g < WT[v]!, 'wt') }))} />
      <CokSecim alan="fe" legend="Özellik" S={S} degis={degis} items={Object.keys(FE).filter((v) => v !== INDIRIMDE).map((v) => ({ value: v, label: v, count: D.fe.includes(v) ? say(L, D, FE[v]!) : say(L, D, FE[v]!, 'fe') }))} />
    </>
  )
}

function Kartlar({ V, grup, adet, dahaFazla, veri, ac }: { V: Lens[]; grup: Grup; adet: number; dahaFazla: () => void; veri: Veri; ac: (l: Lens) => void }) {
  const [kapali, setKapali] = useState<string[]>([])
  const izgara = (A: Lens[]) => <div className="@container"><div className="grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">{A.map((l) => <Kart key={l.id} l={l} yanina={veri.yanina(l)[0]?.l} ac={ac} />)}</div></div>
  const daha = (toplam: number) => toplam > adet && <Button variant="soft" className="mx-auto mt-8 flex" onClick={dahaFazla}>{Math.min(40, toplam - adet)} lens daha göster ({toplam - adet} kaldı)</Button>
  if (grup === 'yok') return <div>{izgara(V.slice(0, adet))}{daha(V.length)}</div>
  let kalan = adet
  const G = grupla(V, grup)
  return (
    <div>
      {G.map(([ad, A]) => {
        const acik = !kapali.includes(ad)
        if (kalan <= 0 && acik) return null
        const gosterilen = acik ? A.slice(0, kalan) : []
        if (acik) kalan -= A.length
        const fiyat = A.flatMap((l) => (l.p ? [l.p] : []))
        return (
          <section key={ad} className="mb-3">
            <h2>
              <button type="button" aria-expanded={acik} onClick={() => setKapali(acik ? [...kapali, ad] : kapali.filter((x) => x !== ad))} className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-sm border-b border-line text-left">
                <span className="text-lead font-semibold">{ad}</span>
                <span className="text-small font-normal text-ink-2 [font-stretch:100%]">{A.length} lens{fiyat.length > 0 && grup !== 'c' && `, ${tl(Math.min(...fiyat))}'den`}</span>
                <ChevronDown aria-hidden className={`ml-auto size-5 text-ink-2 transition-transform motion-reduce:transition-none ${acik ? 'rotate-180' : ''}`} />
              </button>
            </h2>
            {acik && <div className="pt-4 pb-6">{izgara(gosterilen)}</div>}
          </section>
        )
      })}
      {daha(G.filter(([ad]) => !kapali.includes(ad)).reduce((n, [, A]) => n + A.length, 0))}
    </div>
  )
}

function Kart({ l, yanina, ac }: { l: Lens; yanina?: Lens; ac: (l: Lens) => void }) {
  const s = l.sel[0], fazla = l.all.length - 1
  return (
    <article className="relative flex flex-col gap-3 rounded-panel border border-line bg-surface p-4 transition-colors hover:border-line-strong">
      <div className="flex gap-4">
        <LensGorsel l={l} className="size-24 shrink-0" />
        <div className="min-w-0">
          <h3 className="text-body font-semibold">
            <button type="button" onClick={() => ac(l)} className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-panel focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent">
              <span className="block text-small font-normal text-ink-2">{l.b}</span>{l.n}
            </button>
          </h3>
          {l.sk && l.k !== 'Set' && <p className="mt-0.5 text-caption text-ink-2">{l.sk}</p>}
          {(l.r?.p || l.d?.dip) && <p className="mt-1.5 text-caption text-ink-2">{l.r?.p && <span title="İnceleme puanı"><b className="font-semibold text-ink">{l.r.p}</b>/100 puan</span>}{l.d?.dip && <span className="text-ok">{l.r?.p ? ', ' : ''}en düşük fiyatı</span>}</p>}
        </div>
      </div>
      <LensEtiketleri l={l} />
      <div className="mt-auto flex items-end justify-between gap-3 pt-1">
        <div className="min-w-0">
          {s ? <><LensFiyat l={l} /><p className="mt-0.5 text-caption text-ink-2">{s.s}{s.y && <span className="text-ok"> yetkili</span>}{fazla > 0 && `, ${fazla} satıcı daha`}{!s.oto && ', elle girildi'}</p></>
            : <p className="text-small text-ink-2">{l.soon ? 'Henüz satışta değil' : l.out ? `Stokta yok, son fiyat ${tl(l.out.p)}` : "Türkiye'de satışta bulunamadı"}</p>}
        </div>
        <ListeDugmesi l={l} className="relative z-1 shrink-0" />
      </div>
      {yanina && <button type="button" onClick={() => ac(yanina)} className="relative z-1 -mx-4 -mb-4 min-h-11 cursor-pointer rounded-b-panel border-t border-line px-4 py-2.5 text-left text-small text-ink-2 hover:bg-sunken hover:text-ink">Yanına: <b className="font-medium text-ink">{yanina.full}</b></button>}
    </article>
  )
}

const yok = <span className="text-ink-2">–</span>
function TumTablo({ V, ac }: { V: Lens[]; ac: (l: Lens) => void }) {
  const columns: Column<Lens>[] = [
    { id: 'lens', header: 'Lens', className: 'min-w-40', sortValue: (l) => low(l.full), cell: (l) => <button type="button" onClick={() => ac(l)} className="cursor-pointer rounded-sm text-left font-medium text-accent hover:underline">{l.full}</button> },
    { id: 'fiyat', header: 'Fiyat', sortValue: (l) => l.p, cell: (l) => (l.p ? <span className="tabular-nums">{tl(l.p)}{l.d && <Badge tone="ok" className="ml-2">%{l.d.yuzde} indirim</Badge>}</span> : yok) },
    { id: 'odak', header: 'Odak', sortValue: (l) => l.a, cell: (l) => rng(l.a, l.z, ' mm') },
    { id: 'acik', header: 'En açık', sortValue: (l) => l.o, cell: diyafram },
    { id: 'kisik', header: 'En kısık', sortValue: (l) => l.x.min ?? null, cell: (l) => (l.x.min ? `F${l.x.min}` : yok) },
    { id: 'yaprak', header: 'Yaprak', sortValue: (l) => l.x.bl ?? null, cell: (l) => l.x.bl || yok },
    { id: 'motor', header: 'Motor', sortValue: (l) => l.x.m || null, cell: (l) => (l.af ? MOTOR[l.x.m ?? '']?.[1] || 'AF, türü bilinmiyor' : 'Yok, manuel') },
    { id: 'optik', header: 'Eleman/grup', sortValue: (l) => parseInt(l.x.eg ?? '') || null, cell: (l) => l.x.eg || yok },
    { id: 'yakin', header: 'En yakın', sortValue: (l) => l.s?.mf ?? null, cell: (l) => (l.s?.mf ? `${l.s.mf} cm` : yok) },
    { id: 'buyutme', header: 'Büyütme', sortValue: (l) => l.x.mag ?? null, cell: (l) => (l.x.mag ? `${nf(l.x.mag, 3)}x` : yok) },
    { id: 'agirlik', header: 'Ağırlık', sortValue: (l) => l.g, cell: (l) => (l.g ? `${nf(l.g, 0)} g` : yok) },
    { id: 'boyut', header: 'Çap x boy', sortValue: (l) => parseInt(l.s?.d ?? '') || null, cell: (l) => (l.s?.d ? `${l.s.d.replace('x', ' x ')} mm` : yok) },
    { id: 'filtre', header: 'Filtre', sortValue: (l) => l.s?.flt ?? null, cell: (l) => (l.s?.flt ? `${l.s.flt} mm` : yok) },
    { id: 'ois', header: 'Sabitleme', sortValue: (l) => (l.s?.ois ? 1 : 0), cell: (l) => (l.s?.ois ? 'Var' : 'Yok') },
    { id: 'hava', header: 'Hava koruması', sortValue: (l) => (l.s?.wr ? { V: 2, B: 1, Y: 0 }[l.s.wr] : null), cell: (l) => (l.s?.wr ? { V: 'Var', B: 'Bayonette', Y: 'Yok' }[l.s.wr] : yok) },
    { id: 'halka', header: 'Diyafram halkası', sortValue: (l) => l.x.ring ?? (l.af ? null : 1), cell: (l) => (l.x.ring === 1 ? 'Var' : l.x.ring === 0 ? 'Yok' : l.af ? yok : 'Var') },
    { id: 'yil', header: 'Yıl', sortValue: (l) => l.x.yil ?? null, cell: (l) => l.x.yil || yok },
    { id: 'puan', header: 'Puan', sortValue: (l) => l.r?.p ?? null, cell: (l) => l.r?.p || yok },
  ]
  return (
    <>
      <DataTable label="Tüm özellikler tablosu" columns={columns} rows={V} rowKey={(l) => l.id} search={false} step={400} pinned className="overflow-hidden rounded-panel border border-line bg-surface" />
      <p className="mt-2 text-small text-ink-2">Başlığa dokununca o sütuna göre sıralanır. Yana kaydırarak tüm özellikleri görebilirsin.</p>
    </>
  )
}

const BILGI: [string, string][] = [
  ['Yetkili satıcı', "etiketi, satıcının o markanın Türkiye'deki yetkili satıcısı olduğu doğrulandığında görünür. Etiket yoksa garanti belgesini sor."],
  ['Fiyatlar anlık değil.', 'Satıcı sayfaları günde üç kez okunur. "Elle girildi" yazan fiyatlar otomatik okunmaz ve eskimiş olabilir. Fiyatı ve stoğu satıcıda teyit et.'],
  ['Fiyatı bulunamayan', "bir lens Türkiye'de hiç satılmıyor demek değildir; satıcılar düzenli olarak taranır."],
  ['Sigma 18-35mm F1.8 Art', 'bazı ilanlarda "Fuji X uyumlu" görünür ama DSLR lensidir. Fuji X karşılığı Sigma 17-40mm F1.8\'dir.'],
  ['İndirim rozeti', 'satıcının yazdığı "eski fiyat"a bakmaz. Aynı satıcının son 30 gündeki olağan fiyatından en az %3 ucuzsa çıkar.'],
  ['Teknik veriler', "üretici sayfalarından, Wikipedia'nın X-mount tablosundan, Les Deux Pieds Dehors lens listesinden ve inceleme sitelerinden derlendi. Kaynaklarda bulunmayan bilgi \"Bilinmiyor\" yazar. Filtre almadan önce çapı lensin üzerinden teyit et."],
]
const Bilgi = () => (
  <section aria-labelledby="bilgi" className="mt-20 border-t border-line pt-10">
    <h2 id="bilgi" className="text-title-3 font-semibold">Satın almadan önce</h2>
    <div className="mt-6 grid gap-x-10 gap-y-6 text-body text-ink-2 sm:grid-cols-2 lg:grid-cols-3">{BILGI.map(([b, t]) => <p key={b}><b className="font-semibold text-ink">{b}</b> {t}</p>)}</div>
  </section>
)

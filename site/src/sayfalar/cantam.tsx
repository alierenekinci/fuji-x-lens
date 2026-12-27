import { Button, Card, Combobox, EmptyState, RangeTrack, StatRow, TextLink, useToast } from 'avlu-kit'
import { useState, type ReactNode } from 'react'
import { camFit, camPicks, GOAL, GOALS, nf, pairs, tl, type Lens, type Makine } from '../../cekirdek.js'
import { Baslik, Kabuk, Yuklenemedi, Yukleniyor } from '../kabuk'
import { OneriKutulari } from '../parca'
import { adres, adresYaz, useCanta, useVeri, type Veri } from '../veri'

export default function Cantam() {
  const veri = useVeri()
  return (
    <Kabuk sayfa="cantam">
      <Baslik giris="Elindeki makineleri ve lensleri ekle. Odak aralığındaki boşlukları, toplam ağırlığı ve makinene daha uygun lensleri burada görürsün. Çantan yalnızca bu tarayıcıda saklanır, hiçbir yere gönderilmez.">Çantam</Baslik>
      {veri === undefined ? <Yukleniyor /> : !veri || !veri.M.length ? <Yuklenemedi /> : <Icerik veri={veri} />}
      <p className="mt-14 max-w-read border-t border-line pt-6 text-small text-ink-2">Öneriler, makinenin boyutu, gövde içi sabitlemesi, çözünürlüğü, otofokusu ve hava korumasıyla lenslerin özelliklerini eşleştirerek ve çantanda eksik kalan kullanımlara bakarak hesaplanır. Almadan önce fiyatı ve stoğu satıcıda teyit et.</p>
    </Kabuk>
  )
}

function bosluklar(own: Lens[]): string[] {
  const n: string[] = [], var_ = (f: (l: Lens) => boolean) => own.some(f)
  if (!var_((l) => l.a <= 14)) n.push('Geniş açı yok: manzara ve dar iç mekân için 14 mm ve altı.')
  if (!var_((l) => l.z >= 100)) n.push('Tele yok: uzak konular, spor ve doğa için 100 mm üstü.')
  if (!var_((l) => l.z >= 45 && l.a <= 90 && l.o <= 2)) n.push('Portre lensi yok: 50-90 mm arası F2 veya daha aydınlık.')
  if (!var_((l) => l.o <= 1.4)) n.push('Gece ve loş ortam için F1.4 veya daha aydınlık lens yok.')
  let ust = 0
  for (const l of own.filter((x) => !x.set).sort((x, y) => x.a - y.a)) {
    if (ust && l.a / ust >= 2.2 && ust < 200) n.push(`${nf(ust)} mm ile ${nf(l.a)} mm arasında büyük boşluk var.`)
    ust = Math.max(ust, l.z)
  }
  return n
}

function Icerik({ veri }: { veri: Veri }) {
  const { L, M } = veri
  const canta = useCanta()
  const toast = useToast()
  const [paylasilan, setPaylasilan] = useState(() => {
    const p = adres(), al = (k: string, v: Map<string, unknown>) => (p.get(k) ?? '').split(',').filter((i) => v.has(i))
    return { m: al('m', veri.makine), l: al('l', veri.lens) }
  })
  const makineler = canta.m.map((i) => veri.makine.get(i)).filter((m): m is Makine => !!m)
  const lensler = canta.l.map((i) => veri.lens.get(i)).filter((l): l is Lens => !!l)
  const govdeler = makineler.filter((m) => !m.sabit)
  const ekle = (tur: 'm' | 'l') => (id: string) => { if (!canta[tur].includes(id)) canta.degis(tur, id) }
  const kopyala = async () => {
    try {
      await navigator.clipboard.writeText(`${location.origin}${location.pathname}#${new URLSearchParams({ m: canta.m.join(','), l: canta.l.join(',') })}`)
      toast({ title: 'Çanta bağlantısı kopyalandı', tone: 'ok' })
    } catch { toast({ title: 'Bağlantı kopyalanamadı', description: 'Tarayıcı panoya yazmaya izin vermedi.', tone: 'danger' }) }
  }
  return (
    <div className="space-y-12">
      {paylasilan.m.length + paylasilan.l.length > 0 && (
        <Card tone="accent" className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-read">Bu bağlantıda paylaşılmış bir çanta var: {[...paylasilan.m.map((i) => veri.makine.get(i)!.full), ...paylasilan.l.map((i) => veri.lens.get(i)!.full)].join(', ')}.</p>
          <Button onClick={() => { canta.yaz({ m: [...canta.m, ...paylasilan.m], l: [...canta.l, ...paylasilan.l] }); setPaylasilan({ m: [], l: [] }); adresYaz(new URLSearchParams()) }}>Kendi çantama ekle</Button>
        </Card>
      )}
      <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
        <div>
          <Combobox label="Makinelerin" placeholder="Makine ekle" onSelect={ekle('m')} groups={([['Güncel gövdeler', (m) => !m.old && !m.sabit], ['Eski gövdeler', (m) => m.old && !m.sabit], ['Sabit lensli', (m) => m.sabit]] as [string, (m: Makine) => boolean][]).map(([label, f]) => ({ label, items: M.filter(f).sort((a, b) => (b.yil ?? 0) - (a.yil ?? 0)).map((m) => ({ value: m.id, label: m.full, hint: m.yil ? String(m.yil) : undefined })) }))} />
          <ul className="mt-3 divide-y divide-line">
            {makineler.map((m) => <Satir key={m.id} href={`makineler.html#m=${m.id}`} ad={m.full} bilgi={[m.sabit ? 'sabit lens' : m.mp && `${nf(m.mp)} MP`, m.g && `${nf(m.g, 0)} g`].filter(Boolean).join(', ')} cikar={() => canta.degis('m', m.id)} />)}
          </ul>
        </div>
        <div>
          <Combobox label="Lenslerin" placeholder="Lens ekle" onSelect={ekle('l')} groups={[...new Set(L.map((l) => l.b))].map((b) => ({ label: b, items: L.filter((l) => l.b === b && !l.set).sort((x, y) => x.a - y.a || x.z - y.z).map((l) => ({ value: l.id, label: l.full, hint: l.old ? 'eski' : undefined })) }))} />
          <ul className="mt-3 divide-y divide-line">
            {lensler.map((l) => {
              const uyari = govdeler.flatMap((m) => { const u = camFit(m, l).uyari; return u ? [`${m.n}: ${u}`] : [] }).join('; ')
              return <Satir key={l.id} href={`./#l=${l.id}`} ad={l.full} uyari={uyari} bilgi={l.p ? tl(l.p) : 'fiyat yok'} cikar={() => canta.degis('l', l.id)} />
            })}
          </ul>
        </div>
      </div>
      <div aria-live="polite" className="space-y-12">
        {makineler.length + lensler.length === 0
          ? <EmptyState title="Çantan boş">Yukarıdan makineni ve lenslerini seç; ya da <TextLink href="makineler.html">Makineler</TextLink> ve <TextLink href="./">Lensler</TextLink> sayfalarındaki "Çantama ekle" düğmelerini kullan.</EmptyState>
          : <><Ozet makineler={makineler} lensler={lensler} kopyala={kopyala} /><Oneriler makineler={makineler} lensler={lensler} L={L} /></>}
      </div>
    </div>
  )
}

const Satir = ({ href, ad, bilgi, uyari, cikar }: { href: string; ad: string; bilgi: string; uyari?: string; cikar: () => void }) => (
  <li className="flex items-center gap-3 py-2">
    <div className="min-w-0 flex-1"><a href={href} className="font-medium underline-offset-4 hover:text-accent hover:underline">{ad}</a>{uyari && <p className="text-small text-warn">{uyari}</p>}</div>
    <span className="text-right text-small text-ink-2 tabular-nums">{bilgi}</span>
    <Button variant="plain" size="sm" onClick={cikar} aria-label={`Çıkar: ${ad}`}>Çıkar</Button>
  </li>
)

function Ozet({ makineler, lensler, kopyala }: { makineler: Makine[]; lensler: Lens[]; kopyala: () => void }) {
  const hepsi = [...makineler, ...lensler]
  const g = hepsi.reduce((a, x) => a + (x.g || 0), 0), bilinmeyen = hepsi.filter((x) => !x.g).length, deger = lensler.reduce((a, l) => a + (l.p || 0), 0)
  const filtre = [...new Set(lensler.flatMap((l) => (l.s?.flt ? [l.s.flt] : [])))].sort((a, b) => a - b)
  const B = lensler.length ? bosluklar(lensler) : []
  return (
    <section aria-labelledby="ozet">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="ozet" className="text-title-3 font-semibold">Çantanın özeti</h2><Button variant="outline" size="sm" onClick={kopyala}>Çanta bağlantısını kopyala</Button></div>
      <StatRow className="mt-5" items={[
        { label: 'Makine', value: makineler.length }, { label: 'Lens', value: lensler.length }, { label: 'Toplam ağırlık', value: g ? `${nf(g / 1000, 2)} kg` : '–', change: bilinmeyen ? `${bilinmeyen} ürünün ağırlığı bilinmiyor` : undefined },
        { label: 'Lenslerin bugünkü yeni fiyatı', value: deger ? tl(deger) : '–' }, { label: 'Filtre çapları (mm)', value: filtre.length ? filtre.join(', ') : '–' }]} />
      {lensler.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lead font-semibold">Odak aralığın</h3>
          <RangeTrack className="mt-4" label={`Odak aralığın: ${lensler.filter((l) => !l.set).map((l) => `${l.full} ${l.a === l.z ? nf(l.a) : `${nf(l.a)}-${nf(l.z)}`} mm`).join(', ')}`} min={8} max={600} scale="log" ticks={[8, 12, 18, 23, 35, 56, 90, 150, 300, 600]} ranges={lensler.filter((l) => !l.set).map((l) => ({ from: l.a, to: l.z, label: l.full }))} />
          <p className="mt-2 text-small text-ink-2">Çubuklar zoomları, ince çizgiler sabit odakları gösterir. APS-C odak uzaklığı.</p>
          {B.length ? <ul className="mt-4 list-disc space-y-1 pl-5 text-body marker:text-ink-2">{B.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="mt-4 text-body">Odak aralığında belirgin bir boşluk yok.</p>}
        </div>
      )}
    </section>
  )
}

const Grup = ({ baslik, aciklama, children }: { baslik: string; aciklama?: string; children: ReactNode }) => <section><h2 className="text-title-3 font-semibold">{baslik}</h2>{aciklama && <p className="mt-1.5 max-w-read text-small text-ink-2">{aciklama}</p>}<div className="mt-4">{children}</div></section>

function Oneriler({ makineler, lensler, L }: { makineler: Makine[]; lensler: Lens[]; L: Lens[] }) {
  const govdeler = makineler.filter((m) => !m.sabit), haric = lensler.map((l) => l.id)
  const tamam = GOALS.filter((u) => lensler.some(GOAL[u]![0])), eksik = GOALS.filter((u) => !tamam.includes(u))
  return (
    <>
      {!govdeler.length && <Card tone="sunken">{makineler.length ? 'Çantandaki makineler sabit lenslidir; lens önerisi için bir X-mount gövde ekle.' : 'Makineni eklersen öneriler gövdene göre sıralanır.'}</Card>}
      {govdeler.map((m) => {
        const P = camPicks(m, L, { haric, isler: eksik, n: 1 }).flatMap((g) => g.A)
        return <Grup key={m.id} baslik={`${m.full} için eksik kalanlar`} aciklama={tamam.length ? `Çantan ${tamam.join(', ').toLocaleLowerCase('tr')} için yeterli; diğerleri için bu gövdeye en uygun seçenekler:` : 'Bu gövdeye en uygun seçenekler:'}>{P.length ? <OneriKutulari items={P} /> : <p>Tüm kullanımlar için çantan yeterli görünüyor.</p>}</Grup>
      })}
      {lensler.map((l) => {
        const P = pairs(l, L).filter((x) => !haric.includes(x.l.id))
        return P.length > 0 && <Grup key={l.id} baslik={`${l.full} yanına`}><OneriKutulari items={P.map((x) => ({ ...x, uyari: govdeler[0] ? camFit(govdeler[0], x.l).uyari : '' }))} /></Grup>
      })}
    </>
  )
}

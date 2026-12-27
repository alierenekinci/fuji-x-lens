import { ActiveFilters, Button, Card, ChipGroup, Combobox, Slider, Switch, useToast } from 'avlu-kit'
import { useDeferredValue, useEffect, useMemo, useState, type ReactNode } from 'react'
import { GOALS, nf, pairs, sets, tl, type Lens } from '../../cekirdek.js'
import { Baslik, Kabuk, Yuklenemedi, Yukleniyor } from '../kabuk'
import { OneriKutulari } from '../parca'
import { adres, adresYaz, kayitOku, kayitYaz, useListe, useVeri, type Veri } from '../veri'

export default function OneriSayfasi() {
  const veri = useVeri()
  return (
    <Kabuk sayfa="oneri">
      <Baslik giris="Elindeki lensleri ve ne çektiğini seç. Sonuçlar satıcılardaki güncel fiyatlarla, sen değiştirdikçe yenilenir.">Bütçene ve lenslerine göre öneri</Baslik>
      {veri === undefined ? <Yukleniyor /> : !veri ? <Yuklenemedi /> : <Icerik veri={veri} />}
      <p className="mt-14 max-w-read border-t border-line pt-6 text-small text-ink-2">Öneriler odak aralığı, ışık, inceleme puanı, fiyat, filtre çapı, hava koruması ve ağırlığa bakılarak hesaplanır. Almadan önce fiyatı ve stoğu satıcıda teyit et.</p>
    </Kabuk>
  )
}

interface Istek { butce: number; isler: string[]; elde: string[]; af: boolean; hafif: boolean }
// Kaydırıcı 5.000 ile 250.000 TL arasında, düşük bütçede daha ince adımlı
const deger = (v: number) => { const x = 5000 * 50 ** (v / 100), a = x < 20000 ? 500 : x < 60000 ? 1000 : 5000; return Math.round(x / a) * a }
const konum = (t: number) => Math.round((Math.log(t / 5000) / Math.log(50)) * 100)
const dizi = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
const temiz = (o: Record<string, unknown>, lens: Map<string, Lens>): Istek => ({
  butce: Math.min(250000, Math.max(5000, Number(o.butce) || 35000)), isler: dizi(o.isler).filter((x) => GOALS.includes(x)).slice(0, 4), elde: dizi(o.elde).filter((x) => lens.has(x)).slice(0, 8), af: o.af !== false && o.af !== '0', hafif: o.hafif === true || o.hafif === '1',
})
function ilkIstek(lens: Map<string, Lens>): Istek {
  const h = adres()
  if ([...h].length) return temiz({ butce: h.get('b'), isler: h.get('i')?.split('|'), elde: h.get('e')?.split(','), af: h.get('af'), hafif: h.get('hf') }, lens)
  try { const o = JSON.parse(kayitOku('fujix-oneri') ?? 'null'); if (o) return temiz(o, lens) } catch { /* bozuk kayıt: varsayılanla başla */ }
  return { butce: 35000, isler: ['Sokak ve günlük', 'Portre'], elde: [], af: true, hafif: false }
}

function Icerik({ veri }: { veri: Veri }) {
  const { L, lens } = veri
  const [S, setS] = useState(() => ilkIstek(lens))
  const D = useDeferredValue(S)
  const liste = useListe()
  const toast = useToast()
  useEffect(() => {
    kayitYaz('fujix-oneri', D)
    adresYaz(new URLSearchParams({ b: String(D.butce), i: D.isler.join('|'), e: D.elde.join(','), af: D.af ? '1' : '0', hf: D.hafif ? '1' : '0' }))
  }, [D])
  const sonuc = useMemo(() => (D.isler.length ? sets(D, L) : null), [D, L])
  const notlar: ReactNode[] = sonuc ? [
    ...sonuc.elinde.map(([u, l]) => <><b className="font-semibold">{u}</b> için elindeki {l.full} yeterli, ayrıca lens eklemedim.</>),
    ...sonuc.eksik.map(([u, p]) => <><b className="font-semibold">{u}</b> için bu bütçede uygun lens yok{isFinite(p) ? `; en ucuzu ${tl(p)}` : ''}.</>),
    ...(!sonuc.setler.length && sonuc.enAz ? [<>Seçtiklerinin hepsi için en az {tl(sonuc.enAz)} gerekiyor. Bütçeyi artır ya da bir kullanımı çıkar.</>] : []),
  ] : []
  return (
    <div className="space-y-12">
      <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
        <ChipGroup legend="Ne çekeceksin? (en çok dört seçim)" multiple items={GOALS.map((g) => ({ value: g, label: g }))} value={S.isler} onValueChange={(isler) => setS({ ...S, isler: isler.slice(-4) })} />
        <Slider label="Bütçen" value={konum(S.butce)} onValueChange={(v) => setS({ ...S, butce: deger(v) })} min={0} max={100} step={1} format={() => tl(S.butce)} />
        <div className="space-y-3">
          <Combobox label="Elinde hangi lensler var?" placeholder="Lens ekle" onSelect={(id) => { if (!S.elde.includes(id)) setS({ ...S, elde: [...S.elde, id].slice(-8) }) }} groups={[...new Set(L.map((l) => l.b))].map((b) => ({ label: b, items: L.filter((l) => l.b === b && !l.set && !l.soon).sort((x, y) => x.a - y.a || x.z - y.z).map((l) => ({ value: l.id, label: l.full })) }))} />
          <ActiveFilters items={S.elde.map((id) => ({ id, label: lens.get(id)!.full, onRemove: () => setS({ ...S, elde: S.elde.filter((x) => x !== id) }) }))} onClear={() => setS({ ...S, elde: [] })} />
        </div>
        <fieldset>
          <legend className="mb-2 text-small font-semibold">Tercihler</legend>
          <Switch checked={S.af} onCheckedChange={(af) => setS({ ...S, af })}>Yalnızca otofokus</Switch>
          <Switch checked={S.hafif} onCheckedChange={(hafif) => setS({ ...S, hafif })}>Hafif olsun</Switch>
        </fieldset>
      </div>
      <div aria-live="polite" className="space-y-12">
        {D.elde.map((id) => {
          const l = lens.get(id)!, P = pairs(l, L).filter((x) => !D.elde.includes(x.l.id))
          return P.length > 0 && <section key={id}><h2 className="mb-4 text-title-3 font-semibold">{l.full} yanına</h2><OneriKutulari items={P} /></section>
        })}
        {!sonuc ? <Card tone="sunken">Set önerisi için yukarıdan en az bir kullanım seç.</Card> : (
          <section>
            <h2 className="text-title-3 font-semibold">{D.elde.length ? 'Bütçene göre eklenecekler' : 'Bütçene göre setler'}</h2>
            {notlar.length > 0 && <ul className="mt-3 max-w-read space-y-1 text-body text-ink-2">{notlar.map((n, i) => <li key={i}>{n}</li>)}</ul>}
            <div className="mt-6 space-y-10">
              {sonuc.setler.map((k, i) => (
                <article key={k.ids.join()} className="border-t border-line pt-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4"><h3 className="text-lead font-semibold">{['Önerim', 'İkinci seçenek', 'Üçüncü seçenek'][i]}</h3><p className="text-title-3 font-semibold tabular-nums">{tl(k.sum)}</p></div>
                  <div className="mt-4"><OneriKutulari items={k.items.map((x) => ({ l: x.l, rol: x.isler.join(', '), neden: x.neden }))} /></div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-small text-ink-2">{k.items.every((x) => x.l.g) ? `Toplam ${nf(k.items.reduce((a, x) => a + (x.l.g ?? 0), 0), 0)} g, ` : ''}bütçeden {tl(D.butce - k.sum)} kalır</p>
                    <Button variant={i ? 'outline' : 'solid'} onClick={() => { liste.ekle(k.items.map((x) => x.l.full)); toast({ title: `${k.items.length} lens listene eklendi`, tone: 'ok', action: { label: 'Listeyi aç', onClick: () => { location.href = './' } } }) }}>Listeme ekle</Button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

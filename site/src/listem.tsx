import { Button, DataTable, EmptyState, Sheet, useToast, type Column } from 'avlu-kit'
import { tl, type Lens, type Oneri } from '../cekirdek.js'
import { Bolum } from './kabuk'
import { lensOzellikleri } from './lens-ozellik'
import { OneriKutulari } from './parca'
import { useListe, type Veri } from './veri'

const benzer = (x: Lens, y: Lens) => (x.a === x.z && y.a === y.z ? Math.abs(Math.log(x.a / y.a)) < 0.22 : x.k === y.k && x.sk === y.sk)
/** Listedeki lenslerin yanına en çok dört öneri; birbirinin yerine geçenler elenir. */
export function listeyeEk(secili: Lens[], veri: Veri): Oneri[] {
  const c = secili.filter((l) => !l.set), R: Oneri[] = []
  for (let i = 0; i < 3; i++) for (const l of c) {
    const x = veri.yanina(l)[i]
    if (x && !secili.includes(x.l) && !R.some((y) => benzer(y.l, x.l)) && !c.some((y) => benzer(y, x.l))) R.push({ ...x, ek: '' })
  }
  return R.slice(0, 4)
}

export function Listem({ open, onOpenChange, secili, veri, onAc }: { open: boolean; onOpenChange: (o: boolean) => void; secili: Lens[]; veri: Veri; onAc: (l: Lens) => void }) {
  const liste = useListe()
  const toast = useToast()
  const fiyatsiz = secili.filter((l) => !l.p).length
  const ek = listeyeEk(secili, veri)
  const kopyala = async () => {
    try {
      await navigator.clipboard.writeText(secili.map((l) => l.full + (l.p ? `: ${tl(l.p)}, ${l.sel[0]!.s}` : '')).join('\n'))
      toast({ title: 'Liste kopyalandı', tone: 'ok' })
    } catch { toast({ title: 'Liste kopyalanamadı', description: 'Tarayıcı panoya yazmaya izin vermedi.', tone: 'danger' }) }
  }
  return (
    <Sheet open={open} onOpenChange={onOpenChange} side="right" size="lg" title="Listem" footer={secili.length > 0 && <><Button className="flex-1 sm:flex-none" onClick={kopyala}>Listeyi kopyala</Button><Button variant="outline" className="flex-1 sm:flex-none" onClick={liste.bosalt}>Listeyi temizle</Button></>}>
      {secili.length === 0 ? <EmptyState title="Listen boş">Lens kartlarındaki "Ekle" ile lensleri buraya topla; toplam fiyatı ve karşılaştırmayı burada görürsün.</EmptyState> : (
        <div className="space-y-10 pb-4">
          <div>
            <ul className="divide-y divide-line">
              {secili.map((l) => (
                <li key={l.id} className="flex flex-wrap items-center gap-x-3 py-1.5">
                  <button type="button" onClick={() => onAc(l)} className="min-h-10 min-w-0 flex-1 basis-48 cursor-pointer rounded-sm text-left font-medium hover:text-accent">{l.full}</button>
                  <span className="tabular-nums">{l.p ? tl(l.p) : <span className="text-ink-2">fiyat yok</span>}</span>
                  <Button variant="plain" size="sm" onClick={() => liste.degis(l)} aria-label={`Çıkar: ${l.full}`}>Çıkar</Button>
                </li>
              ))}
            </ul>
            <p className="flex justify-between gap-4 border-t border-line-strong pt-3 text-lead font-semibold"><span>Toplam{fiyatsiz ? ` (${fiyatsiz} lensin fiyatı yok)` : ''}</span><span className="tabular-nums">{tl(secili.reduce((a, l) => a + (l.p ?? 0), 0))}</span></p>
          </div>
          {ek.length > 0 && <Bolum baslik="Listene ne eklenebilir"><OneriKutulari items={ek} onAc={onAc} /></Bolum>}
          {secili.length > 1 ? <Bolum baslik={`Karşılaştırma${secili.length > 6 ? ' (ilk 6 lens)' : ''}`}><Karsilastirma lensler={secili.slice(0, 6)} /></Bolum> : <p className="text-small text-ink-2">Karşılaştırma tablosu için en az iki lens ekle.</p>}
        </div>
      )}
    </Sheet>
  )
}

function Karsilastirma({ lensler }: { lensler: Lens[] }) {
  const degerler = lensler.map((l) => new Map([['En uygun fiyat', l.p ? `${tl(l.p)}, ${l.sel[0]!.s}` : l.out ? `Stokta yok, son ${tl(l.out.p)}` : 'Bulunamadı'], ...lensOzellikleri(l).map((x) => [x.term, x.value] as const)]))
  const satirlar = [...new Set(degerler.flatMap((m) => [...m.keys()]))].map((ad) => ({ ad }))
  const columns: Column<{ ad: string }>[] = [
    { id: 'ozellik', header: 'Özellik', cell: (r) => <span className="text-ink-2">{r.ad}</span> },
    ...lensler.map((l, i) => ({ id: l.id, header: l.full, cell: (r: { ad: string }) => degerler[i]!.get(r.ad) ?? '–', className: 'min-w-36 max-w-56 whitespace-normal' })),
  ]
  return <DataTable label="Listendeki lenslerin karşılaştırması" columns={columns} rows={satirlar} rowKey={(r) => r.ad} search={false} pinned className="overflow-hidden rounded-panel border border-line" />
}

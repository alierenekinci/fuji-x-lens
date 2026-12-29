import { DataTable, TextLink, type Column } from 'avlu-kit'
import type { ReactNode } from 'react'
import { MOTOR, nf, rng, tl, type Lens } from '../../cekirdek.js'
import { diyafram, Kutular as Izgara, LensKutu, OneriKutulari } from '../parca'
import { YAZILAR } from '../sayfalar'
import { useKok, useVeri } from '../veri'

/** Yazı içi bağlantı; adres site köküne göre yazılır */
export function Ic({ href, children }: { href: string; children: ReactNode }) {
  const kok = useKok()
  return <TextLink href={kok + href}>{children}</TextLink>
}

/** Fiyat gelene kadar (ve arama motoruna) düz bağlantı listesi görünür. */
export function Kutular({ items }: { items: { id: string; neden: string; ad: string }[] }) {
  const veri = useVeri()
  if (!veri) return <ul>{items.map((x) => <li key={x.id}><Ic href={`#l=${x.id}`}>{x.ad}</Ic>: {x.neden}</li>)}</ul>
  return <div className="my-6"><Izgara>{items.map((x) => { const l = veri.lens.get(x.id); return l && <li key={x.id} className="list-none"><LensKutu l={l} neden={x.neden} className="h-full" /></li> })}</Izgara></div>
}

export function Yanina({ id }: { id: string }) {
  const veri = useVeri()
  const l = veri?.lens.get(id)
  const p = l ? veri!.yanina(l) : []
  return p.length ? <div className="my-6"><OneriKutulari items={p} /></div> : <p><Ic href={`#l=${id}`}>Bu lensin sayfasında güncel önerilere bak</Ic></p>
}

const SATIRLAR: [string, (l: Lens) => ReactNode][] = [
  ['Fiyat', (l) => (l.p ? tl(l.p) + (l.d ? `, %${l.d.yuzde} indirim` : '') : 'Satışta değil')], ['Odak', (l) => rng(l.a, l.z, ' mm')], ['En açık', diyafram], ['Ağırlık', (l) => (l.g ? `${nf(l.g, 0)} g` : '–')],
  ['Yaprak', (l) => l.x.bl || '–'], ['Motor', (l) => MOTOR[l.x.m ?? '']?.[1] || '–'], ['Sabitleme', (l) => (l.s?.ois ? 'Var' : 'Yok')], ['Hava koruması', (l) => (l.s?.wr ? { V: 'Var', B: 'Bayonette', Y: 'Yok' }[l.s.wr] : '–')], ['İnceleme puanı', (l) => l.r?.p || '–'],
]
export function Tablo({ ids }: { ids: string[] }) {
  const kok = useKok()
  const veri = useVeri()
  const A = veri ? ids.map((i) => veri.lens.get(i)).filter((l) => l !== undefined) : []
  if (!A.length) return null
  const satirlar = A.map((l) => ({ l }))
  const columns: Column<{ l: Lens }>[] = [
    { id: 'lens', header: 'Lens', className: 'min-w-40', cell: ({ l }) => <a href={`${kok}#l=${l.id}`} className="avlu-hit inline-block font-medium text-accent underline-offset-4 hover:underline">{l.full}</a> },
    ...SATIRLAR.map(([ad, f]) => ({ id: ad, header: ad, cell: ({ l }: { l: Lens }) => f(l) })),
  ]
  return <DataTable className="my-6 overflow-hidden rounded-panel border border-line bg-surface" label="Lens karşılaştırması" columns={columns} rows={satirlar} rowKey={(r) => r.l.id} pinned />
}

export function Ilgili({ slugs }: { slugs: string[] }) {
  return <YaziListesi yazilar={YAZILAR.filter((y) => slugs.includes(y.slug))} onek="" />
}
export function YaziListesi({ yazilar, onek }: { yazilar: typeof YAZILAR; onek: string }) {
  return (
    <div className="border-t border-line">
      {yazilar.map((y) => (
        <a key={y.slug} href={`${onek}${y.slug}.html`} className="group grid gap-x-10 gap-y-1.5 border-b border-line py-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <span className="text-title-3 font-semibold group-hover:text-accent">{y.baslik}</span>
          <span className="text-body text-ink-2">{y.ozet}</span>
        </a>
      ))}
    </div>
  )
}

import { Badge, Button, cn, ErrorState, Skeleton } from 'avlu-kit'
import type { ReactNode } from 'react'
import { useCanta, useKok } from './veri'

const BAGLANTILAR = [['lensler', '', 'Lensler'], ['makineler', 'makineler.html', 'Makineler'], ['oneri', 'oneri.html', 'Öneri'], ['rehber', 'rehber.html', 'Rehber']] as const

const Sayi = ({ n }: { n: number }) => (n > 0 ? <Badge tone="accent" className="-mr-1.5 min-w-6 justify-center px-1.5 tabular-nums">{n}</Badge> : null)

export function Kabuk({ sayfa, ek, genis, alt, children }: {
  sayfa: string
  /** Üst çubukta Çantam'ın yanına gelen düğme */
  ek?: ReactNode
  genis?: boolean
  /** Ekranın altına yapışan çubuk */
  alt?: ReactNode
  children: ReactNode
}) {
  const kok = useKok()
  const canta = useCanta()
  const bolum = sayfa.split('/')[0]
  return (
    <>
      <a href="#icerik" className="sr-only rounded-field bg-ink px-4 py-2 text-small text-ground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60">İçeriğe geç</a>
      <header data-density="compact" className="mx-auto flex max-w-wide flex-wrap items-center gap-x-6 gap-y-1 px-gutter py-3">
        <a href={kok || './'} className="flex min-h-11 items-center rounded-sm text-body font-bold [font-stretch:122%]">Fuji X lens rehberi</a>
        <div className="ml-auto flex gap-2 md:order-3">
          <Button size="sm" variant="outline" className="border-line" render={<a href={`${kok}cantam.html`} aria-current={bolum === 'cantam' ? 'page' : undefined} />}>Çantam <Sayi n={canta.adet} /></Button>
          {ek}
        </div>
        <nav aria-label="Sayfalar" className="-mx-3 flex w-full gap-0.5 md:order-2 md:mx-0 md:w-auto">
          {BAGLANTILAR.map(([ad, yol, yazi]) => (
            <a key={ad} href={yol ? kok + yol : kok || './'} aria-current={bolum === ad ? 'page' : undefined} className="flex h-control-sm items-center rounded-button px-3 text-small font-medium text-ink-2 transition-colors hover:text-ink aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent">{yazi}</a>
          ))}
        </nav>
      </header>
      <main id="icerik" tabIndex={-1} className={cn('mx-auto px-gutter pt-6 pb-16 outline-none md:pt-10', genis ? 'max-w-wide' : 'max-w-page')}>{children}</main>
      {alt}
      <footer className="border-t border-line px-gutter py-8 text-small text-ink-2">
        <div className="mx-auto max-w-wide">
          Bağımsız bir derlemedir; Fujifilm veya satıcılarla bağlantısı yoktur. Kaynak kodu ve veriler <a className="underline underline-offset-4 hover:text-ink" href="https://github.com/alierenekinci/fuji-x-lens">GitHub'da</a> açıktır.
        </div>
      </footer>
    </>
  )
}

/** Araç sayfalarında başlık küçük durur ki araç ilk ekranda görünsün; yazılarda büyür. */
export function Baslik({ children, giris, buyuk }: { children: ReactNode; giris?: ReactNode; buyuk?: boolean }) {
  return (
    <div className="mb-8 md:mb-10">
      <h1 className={cn('font-bold', buyuk ? 'max-w-[16em] text-title-1' : 'max-w-[24em] text-title-2')}>{children}</h1>
      {giris && <p className={cn('text-ink-2', buyuk ? 'mt-4 max-w-[38em] text-lead' : 'mt-3 max-w-read text-body')}>{giris}</p>}
    </div>
  )
}

export const Yuklenemedi = () => <ErrorState title="Lens verisi yüklenemedi" onRetry={() => location.reload()}>Bağlantını kontrol edip yeniden dene.</ErrorState>
export const Yukleniyor = () => <Skeleton rows={6} rowClassName="h-28" />

/** Ayrıntı ve öneri ekranlarındaki alt bölüm */
export function Bolum({ baslik, aciklama, children, className }: { baslik: ReactNode; aciklama?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('min-w-0', className)}>
      <h3 className="text-lead font-semibold">{baslik}</h3>
      {aciklama && <p className="mt-1 max-w-read text-small text-ink-2">{aciklama}</p>}
      <div className="mt-3">{children}</div>
    </section>
  )
}

export function DisBaglantilar({ items }: { items: [string | undefined, string][] }) {
  return (
    <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-small">
      {items.filter(([u]) => u).map(([u, yazi]) => <a key={yazi} href={u} target="_blank" rel="noopener" className="inline-flex min-h-8 items-center text-accent underline underline-offset-4 hover:text-accent-hover pointer-coarse:min-h-11">{yazi}</a>)}
    </p>
  )
}

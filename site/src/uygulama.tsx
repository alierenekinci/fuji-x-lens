import { AvluProvider } from 'avlu-kit'
import type { ComponentType } from 'react'
import { YAZILAR } from './sayfalar'
import { Kok } from './veri'
import { YaziSayfasi } from './yazi'

/** Tarayıcı ve ön çizim aynı ağacı kurar. */
export function Uygulama({ sayfa, Icerik }: { sayfa: string; Icerik: ComponentType }) {
  const yazi = YAZILAR.find((y) => `rehber/${y.slug}` === sayfa)
  return <AvluProvider><Kok value={yazi ? '../' : ''}>{yazi ? <YaziSayfasi yazi={yazi}><Icerik /></YaziSayfasi> : <Icerik />}</Kok></AvluProvider>
}
/** Sayfa adından dosya yolu: 'rehber/gezi' bir yazıdır, 'oneri' bir sayfa */
export const dosya = (sayfa: string) => (sayfa.startsWith('rehber/') ? `./yazilar/${sayfa.slice(7)}.tsx` : `./sayfalar/${sayfa}.tsx`)

import type { ReactNode } from 'react'
import { Baslik, Kabuk } from './kabuk'
import type { Yazi } from './sayfalar'

export function YaziSayfasi({ yazi, children }: { yazi: Yazi; children: ReactNode }) {
  return (
    <Kabuk sayfa={`rehber/${yazi.slug}`}>
      <a href="../rehber.html" className="mb-4 inline-flex min-h-11 items-center text-small text-accent underline underline-offset-4 hover:text-accent-hover">Tüm rehber yazıları</a>
      <Baslik buyuk giris={yazi.ozet}>{yazi.baslik}</Baslik>
      <div className="yazi">{children}</div>
      <p className="mt-10 max-w-read text-small text-ink-2">Kutulardaki ve tablolardaki fiyatlar bu sayfa açılırken güncel veriden okunur. Almadan önce satıcıda teyit et.</p>
    </Kabuk>
  )
}

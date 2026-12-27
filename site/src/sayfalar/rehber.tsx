import { TextLink } from 'avlu-kit'
import { Baslik, Kabuk } from '../kabuk'
import { YAZILAR } from '../sayfalar'
import { YaziListesi } from '../yazilar/parcalar'

export default function RehberSayfasi() {
  return (
    <Kabuk sayfa="rehber">
      <Baslik buyuk giris={<>Kısa yazılar, güncel Türkiye fiyatlarıyla. Kendi durumuna özel cevap için <TextLink href="oneri.html">Öneri sayfasına</TextLink> bak.</>}>Hangi lensi, neden almalı?</Baslik>
      <YaziListesi yazilar={YAZILAR} onek="rehber/" />
    </Kabuk>
  )
}

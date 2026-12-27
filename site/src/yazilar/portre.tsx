import { Ilgili, Kutular, Tablo } from './parcalar'

export default function YaziPortre() {
  return (
    <>
      <h2>Işık ve bulanıklık</h2>
      <p>F1.2, F1.7'nin iki katı ışık alır. Arka plan da daha yumuşak dağılır ama 56 mm F1.7 zaten arka planı rahatça eritir. F1.2'nin asıl farkı arka plan yakınken ve ışık çok azken görünür.</p>
      <h2>Karşılığında ne veriyorsun?</h2>
      <p>Ağırlık. Viltrox'un 56 mm F1.7 Air modeli 171 gram, F1.2 Pro modeli 575 gramdır. Küçük bir gövdede ikincisi öne belirgin biçimde ağır basar. Fiyat farkını aşağıdaki tabloda güncel haliyle görebilirsin.</p>
      <Tablo ids={['viltrox-56mm-f1-7-air', 'viltrox-56mm-f1-4', 'sigma-56mm-f1-4', 'viltrox-56mm-f1-2-pro', 'fujifilm-xf-56mm-f1-2']} />
      <h2>Kime hangisi?</h2>
      <ul><li>Aile, arkadaş ve gezi portresi: F1.7 yeter, hep yanında olur.</li><li>Düğün, etkinlik ve loş mekân: F1.4 ya da F1.2 işi kolaylaştırır.</li><li>Dışarıda, mesafe varsa: 75-90 mm arka planı daha çok sıkıştırır, F1.8 ve F2 bile yeterince eritir.</li></ul>
      <Kutular items={[{ id: 'viltrox-75mm-f1-8-evo', neden: '335 gram, dışarıda portre', ad: 'Viltrox 75mm F1.8 EVO' }, { id: 'fujifilm-xf-90mm-f2', neden: 'Hızlı netleme ve çok keskin, 540 gram', ad: 'Fujifilm XF 90mm F2' }, { id: 'viltrox-90mm-f2-2-evo', neden: '90 mm bakışı daha hafif ve ucuz gövdede', ad: 'Viltrox 90mm F2.2 EVO' }]} />
      <h2>Yaprak sayısına da bak</h2>
      <p>Arkadaki ışıkların diyaframı biraz kısınca da yuvarlak kalması yaprak sayısına bağlıdır. 11 yapraklı lensler bunu 9 yapraklılardan daha iyi korur. Diyafram tam açıkken fark yoktur, çünkü yapraklar zaten kenara çekilmiştir.</p>
      <h2>Sırada ne var?</h2>
      <Ilgili slugs={['tele', 'terimler']} />
    </>
  )
}

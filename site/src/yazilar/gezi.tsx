import { Ilgili, Kutular, Tablo } from './parcalar'

export default function YaziGezi() {
  return (
    <>
      <h2>Tek lensle çıkmak</h2>
      <p>Lens değiştirmek istemiyorsan iki yol var. Birincisi 16-300 ya da 18-300 mm gibi her şeyi yapan bir süper zoom. İkincisi 17-70 ya da 16-80 mm gibi daha kısa ama daha aydınlık bir zoom. Süper zoom uzaktaki detayı yakalar, karşılığında uzun uçta yumuşar ve karanlıktır.</p>
      <Kutular items={[{ id: 'tamron-18-300mm-f3-5-6-3', neden: 'Tek lensle en geniş aralıklardan biri, sabitlemeli', ad: 'Tamron 18-300mm F3.5-6.3' }, { id: 'sigma-16-300mm-f3-5-6-7', neden: '16 mm ile daha geniş başlıyor', ad: 'Sigma 16-300mm F3.5-6.7' }, { id: 'tamron-17-70mm-f2-8', neden: 'Tüm aralıkta F2.8 ve sabitleme; 525 gram', ad: 'Tamron 17-70mm F2.8' }]} />
      <h2>İki küçük lensle çıkmak</h2>
      <p>Küçük bir zoom ve küçük bir F1.7 sabit odak, çoğu süper zoomdan hafiftir. Örneğin Sigma 18-50 ile Viltrox 35 mm F1.7 Air birlikte 455 gram eder. Gündüz zoom, akşam sabit odak takılı kalır; günde bir kez lens değiştirirsin.</p>
      <Kutular items={[{ id: 'sigma-18-50mm-f2-8', neden: '285 gram, tüm aralıkta F2.8', ad: 'Sigma 18-50mm F2.8' }, { id: 'viltrox-35mm-f1-7-air', neden: '170 gram, akşam için', ad: 'Viltrox 35mm F1.7 Air' }]} />
      <h2>Yağmur, toz ve deniz</h2>
      <p>Hava koruması lensi su geçirmez yapmaz, serpintiye ve toza karşı contalar ekler. İşe yaraması için gövdenin de korumalı olması gerekir. Kötü havada çekeceksen listede "Hava korumalı" filtresini aç.</p>
      <Tablo ids={['tamron-17-70mm-f2-8', 'sigma-18-50mm-f2-8', 'fujifilm-xf-16-50mm-f2-8-4-8', 'tamron-18-300mm-f3-5-6-3', 'sigma-16-300mm-f3-5-6-7']} />
      <h2>Sırada ne var?</h2>
      <Ilgili slugs={['portre', 'tele']} />
    </>
  )
}

import { Ic, Ilgili, Kutular } from './parcalar'

export default function YaziIlkLens() {
  return (
    <>
      <h2>Kısa cevap</h2>
      <p>Ne çekeceğini henüz bilmiyorsan zoom al. Akşam, ev içi ve insan çekiyorsan sabit odaklı, F1.7 ya da F1.4 bir lens daha çok işine yarar. İkisini birden alacak bütçen yoksa ucuz bir sabit odak, pahalı bir zoomdan daha hızlı öğretir.</p>
      <h2>Zoom ne zaman doğru?</h2>
      <p>Gezide, kalabalıkta ve çocukların peşinde lens değiştirmek zordur. 16-50 ya da 18-50 mm aralığı geniş manzaradan yakın portreye kadar günlük işin çoğunu görür. Burada bakılacak ilk şey diyaframdır: tüm aralıkta F2.8 kalan bir zoom, uzun ucunda F4.8'e düşen bir zoomdan orada yaklaşık üç kat fazla ışık alır.</p>
      <Kutular items={[{ id: 'sigma-18-50mm-f2-8', neden: 'Küçük, hafif ve tüm aralıkta F2.8. Lens içi sabitleme yok', ad: 'Sigma 18-50mm F2.8' }, { id: 'fujifilm-xf-16-50mm-f2-8-4-8', neden: 'Hava korumalı ve 16 mm ile daha geniş başlıyor, uzun uçta F4.8', ad: 'Fujifilm XF 16-50mm F2.8-4.8' }, { id: 'fujifilm-xc-13-33mm-f3-5-6-3', neden: '125 gram; cepte taşınacak en küçük zoom, diyaframı karanlık', ad: 'Fujifilm XC 13-33mm F3.5-6.3' }]} />
      <h2>Sabit odak ne zaman doğru?</h2>
      <p>F1.7 bir lens, F2.8 zoomun yaklaşık 2,7 katı ışık alır. Bu fark akşam sokakta titrek kareyi net kareye çevirir ve arka planı eritir. Karşılığında zoom yapmak için yürümen gerekir. İlk sabit odak için iki güvenli nokta var: insan gözüne yakın duran 33-35 mm ve biraz daha geniş olan 23-25 mm. Evde ve dar yerde çekiyorsan 23-25 mm daha rahattır.</p>
      <Kutular items={[{ id: 'viltrox-35mm-f1-7-air', neden: 'Fiyatına göre en rahat başlangıç; 170 gram', ad: 'Viltrox 35mm F1.7 Air' }, { id: 'viltrox-25mm-f1-7-air', neden: 'Dar mekân ve sokak için daha geniş bakış', ad: 'Viltrox 25mm F1.7 Air' }, { id: 'fujifilm-xf-35mm-f2', neden: 'Hava korumalı ve diyafram halkalı Fujifilm seçeneği', ad: 'Fujifilm XF 35mm F2' }]} />
      <h2>İkisini birleştirmek</h2>
      <p>En dengeli başlangıç, küçük bir zoom ile ucuz bir F1.7 sabit odaktır. Zoom gündüzü, sabit odak akşamı çözer. Hangi ikilinin bütçene sığdığını <Ic href="oneri.html">Öneri sayfasında</Ic> görebilirsin.</p>
      <h2>Sırada ne var?</h2>
      <Ilgili slugs={['kit-lensin-yanina', '23-33-56']} />
    </>
  )
}

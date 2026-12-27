import { Ilgili, Kutular, Yanina } from './parcalar'

export default function YaziKitLensinYanina() {
  return (
    <>
      <h2>Önce eksiği bul</h2>
      <p>Kit zoomları gündüz iyidir. Eksikleri genelde üç yerde çıkar: ışık azalınca, konu uzaklaşınca ve kadraj dar gelince. Son bir ayda en çok hangisinde takıldıysan ikinci lens odur. Aynı aralıkta daha pahalı bir zoom almak çoğu kişinin sorununu çözmez.</p>
      <h2>Işık yetmiyorsa: F1.7 veya F1.4 sabit odak</h2>
      <p>Kit zoomu 35 mm'de F3.5 civarındadır. F1.7 bir lens aynı yerde dört kattan fazla ışık alır. En ucuz ve en çok fark ettiren adım budur.</p>
      <Kutular items={[{ id: 'viltrox-35mm-f1-7-air', neden: 'Ev içi, yemek, arkadaşlar', ad: 'Viltrox 35mm F1.7 Air' }, { id: 'viltrox-56mm-f1-7-air', neden: 'Portre ağırlıklı çekiyorsan', ad: 'Viltrox 56mm F1.7 Air' }, { id: 'sigma-23mm-f1-4', neden: 'Gece sokak ve iç mekân', ad: 'Sigma 23mm F1.4' }]} />
      <h2>Konu uzaktaysa: tele zoom</h2>
      <p>Sahne, saha, hayvanat bahçesi, dağdaki ev. 50-230 ve 70-300 mm lensler kit zoomunun bittiği yerden başlar. İkisinde de görüntü sabitleme var, bu uzun odakta gövde sabitlemesi olmayan makinelerde önemlidir.</p>
      <Kutular items={[{ id: 'fujifilm-xc-50-230mm-f4-5-6-7', neden: '375 gram, en uygun fiyatlı tele zoom', ad: 'Fujifilm XC 50-230mm F4.5-6.7' }, { id: 'fujifilm-xf-70-300mm-f4-5-6', neden: 'Daha uzun, daha hızlı netleme, hava korumalı', ad: 'Fujifilm XF 70-300mm F4-5.6' }]} />
      <h2>Kadraj dar geliyorsa: geniş açı</h2>
      <p>Oda içi, mimari ve manzara için 16-18 mm bazen yetmez. 9-12 mm arası bir lens, 18 mm'ye göre kadrajın enini 1,5 ila 2 kat açar.</p>
      <Kutular items={[{ id: 'viltrox-9mm-f2-8-air', neden: 'Çok geniş ve hafif, fiyatı uygun', ad: 'Viltrox 9mm F2.8 Air' }, { id: 'sigma-10-18mm-f2-8', neden: 'Tüm aralıkta F2.8 zoom', ad: 'Sigma 10-18mm F2.8' }, { id: 'samyang-af-12mm-f2', neden: 'Gece gökyüzü için F2', ad: 'Samyang AF 12mm F2' }]} />
      <h2>XF 18-55 kullanıyorsan motorun önerisi</h2>
      <p>Aşağıdaki üç lens güncel fiyat, inceleme puanı, filtre çapı ve ağırlığa göre hesaplandı.</p>
      <Yanina id="fujifilm-xf-18-55mm-f2-8-4" />
      <h2>Sırada ne var?</h2>
      <Ilgili slugs={['23-33-56', 'gezi']} />
    </>
  )
}

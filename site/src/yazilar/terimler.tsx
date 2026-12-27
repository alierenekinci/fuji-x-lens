import { Ic, Ilgili } from './parcalar'

export default function YaziTerimler() {
  return (
    <>
      <h2>Diyafram: F1.4 ile F16 arası</h2>
      <p>F'nin yanındaki sayı küçüldükçe delik büyür. Her tam adım (F1.4, F2, F2.8, F4) ışığı yarıya indirir. En açık değer karanlıkta ne kadar rahat olduğunu, en kısık değer manzarada derinliği ne kadar uzatabildiğini söyler. Fuji X gövdelerde F11'den sonra kırınım yüzünden keskinlik azalmaya başlar; F16 ve F22 gerektiğinde kullanılır.</p>
      <h2>Yaprak sayısı</h2>
      <p>Diyafram deliğini oluşturan kanatlardır. Sayı arttıkça kısılmış diyafram daha yuvarlak kalır, arka plandaki ışıklar da öyle görünür. Tek sayıda yaprak, ışık kaynaklarında yaprak sayısının iki katı kadar ışın çıkarır.</p>
      <h2>Netleme motoru</h2>
      <ul><li><b>Lineer motor (LM, VXD, HLA) ve ses bobini (VCM):</b> hızlı ve sessiz, hareketli konu ve video için en iyisi.</li><li><b>Adım motoru (STM, RXD):</b> sessiz ve akıcı, çoğu iş için yeterli.</li><li><b>DC motor:</b> eski ve bazı büyük diyaframlı lenslerde; daha sesli, bazen daha yavaş.</li></ul>
      <h2>Büyütme ve en yakın netleme</h2>
      <p>1x büyütmede 2 cm'lik bir böcek sensörde de 2 cm yer kaplar; gerçek makro budur. 0,1-0,2x günlük lenslerin aralığıdır. En yakın netleme mesafesi sensörden ölçülür, yani lensin ucundan konuya kalan mesafe daha kısadır.</p>
      <h2>Eleman ve grup</h2>
      <p>İçerideki cam sayısı ve bunların kaç takım hâlinde durduğudur. Çok cam tek başına daha iyi lens demek değildir. Karşılaştırırken inceleme sonuçlarına bakmak daha doğrudur.</p>
      <h2>Kısaltmalar</h2>
      <ul><li><b>R:</b> diyafram halkası var.</li><li><b>LM:</b> lineer motor.</li><li><b>WR:</b> hava koruması var.</li><li><b>OIS:</b> görüntü sabitleme lensin içinde.</li><li><b>XF ve XC:</b> Fujifilm'in üst ve uygun fiyatlı serileri.</li></ul>
      <p>Tüm lenslerin bu değerlerini ana sayfadaki <Ic href="./">tablo görünümünde</Ic> yan yana görebilirsin.</p>
      <h2>Sırada ne var?</h2>
      <Ilgili slugs={['ilk-lens', 'kit-lensin-yanina']} />
    </>
  )
}

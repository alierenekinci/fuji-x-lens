import { Ilgili, Kutular, Yanina } from './parcalar'

export default function YaziTele() {
  return (
    <>
      <h2>Kaç milimetre gerekir?</h2>
      <p>Sahne ve okul gösterisi için 150-200 mm çoğu salonda yeter. Saha sporu için 200-300 mm, kuş için 400 mm ve üstü rahat ettirir. Küçük bir kuş 300 mm'de bile kadrajın küçük bir kısmını doldurur.</p>
      <Kutular items={[{ id: 'fujifilm-xc-50-230mm-f4-5-6-7', neden: 'Sahne ve gezi, 375 gram', ad: 'Fujifilm XC 50-230mm F4.5-6.7' }, { id: 'fujifilm-xf-70-300mm-f4-5-6', neden: 'Saha sporu ve doğaya giriş', ad: 'Fujifilm XF 70-300mm F4-5.6' }, { id: 'sigma-100-400mm-f5-6-3', neden: '400 mm için uygun fiyatlı yol', ad: 'Sigma 100-400mm F5-6.3' }, { id: 'tamron-150-500mm-f5-6-7', neden: '500 mm erişim, 1.710 gram', ad: 'Tamron 150-500mm F5-6.7' }, { id: 'fujifilm-xf-150-600mm-f5-6-8', neden: '600 mm, uzayan tüp yok', ad: 'Fujifilm XF 150-600mm F5.6-8' }]} />
      <h2>Işık mı, erişim mi?</h2>
      <p>F2.8 bir tele zoom, F5.6'nın dört katı ışık alır. Kapalı salonda bu fark deklanşör hızını dörde katlar. Açık havada güneş varken aynı farka daha az ihtiyacın olur; orada uzun odak daha değerlidir.</p>
      <Kutular items={[{ id: 'sigma-50-120mm-f2-8', neden: 'Salon ve etkinlik için hafif F2.8', ad: 'Sigma 50-120mm F2.8' }, { id: 'fujifilm-xf-50-140mm-f2-8', neden: 'Üçlü lineer motor, sabitlemeli, 995 gram', ad: 'Fujifilm XF 50-140mm F2.8' }]} />
      <h2>Motor neden önemli?</h2>
      <p>Hareketli konuda lensin odak grubunu ne kadar hızlı taşıdığı belirleyicidir. Lineer motorlu lensler burada öne çıkar. Listede "Netleme motoru" filtresinden Lineer seçebilirsin.</p>
      <h2>XF 70-300 alırsan yanına</h2>
      <Yanina id="fujifilm-xf-70-300mm-f4-5-6" />
      <h2>Sırada ne var?</h2>
      <Ilgili slugs={['terimler', 'ilk-lens']} />
    </>
  )
}

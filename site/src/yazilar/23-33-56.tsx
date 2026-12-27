import { Ilgili, Kutular, Tablo } from './parcalar'

export default function Yazi233356() {
  return (
    <>
      <h2>Aralarındaki fark</h2>
      <p>Fuji X gövdelerde 23 mm tam karedeki 35 mm'ye, 33-35 mm yaklaşık 50 mm'ye, 56 mm ise 85 mm'ye denk gelir. 23 mm insanı ortamıyla gösterir. 33 mm gözün gördüğüne yakındır. 56 mm yüzü öne çıkarır, arka planı eritir.</p>
      <h2>İki lens alacaksan aralığı aç</h2>
      <p>İyi bir ikilide uzun odak, kısa olanın en az iki katıdır. 23 ve 56 mm bu yüzden iyi bir ikilidir: biri mekânı, diğeri insanı çözer. 23 ile 33 ya da 33 ile 56 birbirine daha yakındır; çantadan her seferinde aynı lens çıkar, diğeri evde kalır.</p>
      <h2>Bütçe dostu ikili</h2>
      <Kutular items={[{ id: 'viltrox-25mm-f1-7-air', neden: '170 gram, 58 mm filtre', ad: 'Viltrox 25mm F1.7 Air' }, { id: 'viltrox-56mm-f1-7-air', neden: '171 gram, 58 mm filtre: iki lens aynı filtreyi kullanır', ad: 'Viltrox 56mm F1.7 Air' }]} />
      <h2>Hava korumalı ve hızlı ikili</h2>
      <Kutular items={[{ id: 'fujifilm-xf-23mm-f1-4', neden: 'Lineer motor, hava koruması, F1.4', ad: 'Fujifilm XF 23mm F1.4' }, { id: 'fujifilm-xf-56mm-f1-2', neden: 'F1.2 ve 11 yaprak; netlemesi 23 mm kadar hızlı değil', ad: 'Fujifilm XF 56mm F1.2' }]} />
      <h2>Tek lens alacaksan</h2>
      <p>33-35 mm. Ne geniş ne dar olduğu için çoğu işte idare eder. Dar evlerde ve sokakta 23 mm daha rahat bulunabilir.</p>
      <Tablo ids={['viltrox-33mm-f1-4', 'fujifilm-xf-33mm-f1-4', 'fujifilm-xf-35mm-f2', 'viltrox-35mm-f1-7-air', 'sigma-30mm-f1-4']} />
      <h2>Sırada ne var?</h2>
      <Ilgili slugs={['gezi', 'portre']} />
    </>
  )
}

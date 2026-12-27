/** Sitenin sayfaları. Adresler yayındaki bağlantılarla aynı kalmalı. */
export interface Yazi { slug: string; baslik: string; ozet: string }

export const YAZILAR: Yazi[] = [
  { slug: 'ilk-lens', baslik: 'Fuji X için ilk lens: zoom mu, sabit odak mı?', ozet: 'Yeni gövdene ilk lensi seçerken karar üç soruya iner: nerede çekiyorsun, ne kadar taşımak istiyorsun, ışık ne kadar az?' },
  { slug: 'kit-lensin-yanina', baslik: 'Kit lensinin yanına ne alınır?', ozet: 'Elinde 18-55, 16-50, 15-45 ya da 13-33 mm var. İkinci lens, kit lensinin yapamadığı tek şeyi yapmalı.' },
  { slug: '23-33-56', baslik: '23, 33 ve 56 mm: hangi ikili sana uyar?', ozet: 'Üç sabit odak klasik bir takım. Çoğu kişiye ikisi yeter, önemli olan aradaki mesafeyi doğru seçmek.' },
  { slug: 'gezi', baslik: 'Gezi için tek lens mi, iki lens mi?', ozet: 'Valizde her gram sayılır, ama akşam yemeğinde F6.3 bir lensle kalmak da can sıkar.' },
  { slug: 'portre', baslik: 'Portre lensi seçerken F1.2, F1.4 ve F1.7 ne fark ettirir?', ozet: 'Aynı odakta üç diyafram ve üç katı aşan ağırlık farkı. Fark kağıtta büyük, fotoğrafta her zaman öyle değil.' },
  { slug: 'tele', baslik: 'Kuş, spor ve sahne: hangi tele lens?', ozet: 'Uzaktaki konuda iki şey önemlidir: yeterince uzanmak ve hareketi yakalayacak ışık.' },
  { slug: 'terimler', baslik: 'Lens özellikleri ne demek?', ozet: 'Yaprak sayısı, motor türü, büyütme, eleman ve grup: hangisi fotoğrafını değiştirir, hangisi yalnızca kutuda yazar?' },
]

export interface Sayfa { dosya: string; baslik: string; aciklama: string }

export const SAYFALAR: Record<string, Sayfa> = {
  lensler: { dosya: 'index.html', baslik: 'Fuji X lens rehberi', aciklama: "Türkiye'de satılan Fujifilm X uyumlu lensler: tüm teknik özellikler, inceleme özetleri, satıcı fiyatları, gerçek indirimler ve yanına ne alınır önerileri." },
  makineler: { dosya: 'makineler.html', baslik: 'Fuji X makineleri ve onlara uygun lensler', aciklama: 'Tüm Fujifilm X makineleri: lens değiştirilebilen X-mount gövdeler ve sabit lensli X100, X half gibi modeller. Teknik özellikler, üretici içeriği ve her makineye daha uygun lensler.' },
  oneri: { dosya: 'oneri.html', baslik: 'Lens önerisi: bütçene ve lenslerine göre Fuji X seti', aciklama: "Bütçeni, ne çektiğini ve elindeki lensleri söyle; Türkiye'deki güncel fiyatlarla Fuji X lens seti ve yanına ne alınır önerisi al." },
  cantam: { dosya: 'cantam.html', baslik: 'Çantam: makinen ve lenslerin, sana uygun öneriler', aciklama: 'Elindeki Fuji X makineyi ve lensleri ekle; odak aralığındaki boşlukları, toplam ağırlığı, güncel değerini ve makinene daha uygun lens önerilerini gör.' },
  rehber: { dosya: 'rehber.html', baslik: 'Fuji X lens rehberi yazıları', aciklama: 'Hangi lensin yanına ne alınır, ilk lens, portre, gezi ve tele lens seçimi. Fiyatlar güncel veriden.' },
  ...Object.fromEntries(YAZILAR.map((y) => [`rehber/${y.slug}`, { dosya: `rehber/${y.slug}.html`, baslik: y.baslik, aciklama: y.ozet }])),
}

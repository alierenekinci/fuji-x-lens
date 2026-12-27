# Fuji X lens rehberi

Türkiye'de satılan Fujifilm X uyumlu lensleri karşılaştıran, fiyatları günde üç kez kendiliğinden güncellenen açık kaynak bir rehber.

**Site:** https://fujixlens.alierenekinci.com

## Neler var?

- Odak aralığı ve diyaframa göre lens matrisi
- Tüm X-mount lensler: otofokuslu ve manuel, fiyatı bulunamayanlar dahil
- Kullanım amacı, marka ve seri, tür ve alt tür, diyafram, odak uzaklığı, fiyat, ağırlık ve özelliğe göre filtre; gruplama, karşılaştırma ve alışveriş listesi
- Her lens için diyafram aralığı ve yaprak sayısı, netleme motoru, optik yapı, büyütme ve diğer teknik özellikler; hepsi yan yana tablo görünümünde
- İnceleme sitelerinden kaynak bağlantılı görüş özetleri, kadraj ve diyafram çizimleri, açık lisanslı örnek fotoğraflar
- Öneri motoru: yanına ne alınır, yerine ne düşünülür, bütçeye ve eldeki lenslere göre set (`oneri.html`)
- Güncel fiyatlı rehber yazıları (`rehber.html`)
- Tüm Fujifilm X makineleri: X-mount gövdeler ve sabit lensli modeller, teknik özellikler ve her makineye daha uygun lensler (`makineler.html`)
- Çantam: elindeki makine ve lensler, odak aralığı boşlukları ve makineye göre öneriler; yalnızca tarayıcıda saklanır (`cantam.html`)
- Makine ve lens sayfalarında üreticinin ürün sayfası, örnek fotoğrafları ve kendi sayfasında yayımladığı tanıtım videosu
- Satıcı fiyatları, fiyat geçmişi ve kartta gerçek indirim rozeti

## Nasıl çalışır?

1. GitHub Actions her gün Türkiye saatiyle 09:10, 14:10 ve 20:10'da satıcı sayfalarını okur.
2. Fiyatlar, geçmiş ve fırsatlar `site/data` klasörüne yazılır.
3. Site derlenir ve GitHub Pages'te yeniden yayınlanır.

GitHub zamanlanmış çalışmaları geciktirebilir.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `config/kaynaklar.json` | Okunan satıcı sayfaları |
| `config/tarama.json` | Fiyatı bulunamayan lensler için satıcı taramasının kaydı |
| `config/ayarlar.json` | Fırsat eşikleri ve isteğe bağlı hedef fiyatlar |
| `site/cekirdek.js` | Ortak çekirdek: veri yükleme, indirim hesabı ve öneri motoru (arayüzden bağımsız) |
| `site/src/` | React arayüzü: `sayfalar/`, `yazilar/` ve ortak parçalar; bileşenler [avlu-kit](https://github.com/alierenekinci/avlu)'ten gelir |
| `site/src/sayfalar.ts` | Sayfaların adresi, başlığı ve açıklaması |
| `scripts/derle.mjs` | Siteyi `dist/` klasörüne derler; başlıkları ve yazıları HTML olarak önceden çizer |
| `site/data/lenses.json` | Lensler ve teknik özellikler (`x`: optik yapı, yaprak, en kısık diyafram, büyütme, motor, halka, yıl) |
| `site/data/cameras.json` | Fujifilm X makineleri ve teknik özellikleri |
| `site/data/uretici.json` | Üreticinin resmi ürün sayfası (`u`), örnek fotoğraf sayfası (`o`) ve tanıtım videosu (`v`, YouTube kimliği) |
| `site/data/gorusler.json` | İnceleme puanı ve görüş özetleri, kaynak adresiyle |
| `site/data/prices.json` | Güncel fiyatlar |
| `site/data/history.json` | Fiyat geçmişi |
| `site/data/deals.json` | Şu anki fırsatlar |
| `site/data/rapor.json` | Son okumanın satıcı bazında sonucu |

## Fırsat kuralı

Stoktaki bir ürün, aşağıdakilerden biri geçerliyse fırsat sayılır:

- Fiyat, aynı satıcının son 30 gündeki olağan (medyan) fiyatından en az %8 ucuz.
- Fiyat, kayıtlardaki en düşük değerin en az %3 altında.
- `config/ayarlar.json` içinde o lens için bir hedef fiyat var ve fiyat ona indi.

İlk iki kural için aynı satıcıdan en az 6 önceki okuma gerekir. Satıcının yazdığı "eski fiyat" dikkate alınmaz. Aşırı değişen bir fiyat, iki kez üst üste görülmeden kabul edilmez.

## İndirim rozeti

Karttaki rozet, stoktaki en uygun fiyat aynı satıcının son 30 gündeki olağan fiyatından en az %3 ucuzsa çıkar. Satıcının yazdığı "eski fiyat" kullanılmaz.

## Veri kaynakları

Teknik veriler üretici sayfalarından, İngilizce Wikipedia'nın Fujifilm X-mount maddesinden, Les Deux Pieds Dehors lens listesinden ve PetaPixel PixelMeter'dan derlendi. Kaynakta bulunmayan alan boş bırakılır. Görüşler, `gorusler.json` içindeki adreslerdeki incelemelerin kısa özetleridir. Ürün görselleri kopyalanmaz; satıcının sayfasındaki adresten, satıcı adıyla gösterilir.

`node scripts/dogrula.mjs` verinin tutarlılığını ve öneri motorunu denetler.

## Kendi kopyanı çalıştırmak

1. Depoyu çatalla veya kopyala.
2. **Settings > Pages > Source** bölümünde **GitHub Actions** seç.
3. **Actions** sekmesinden iş akışını bir kez elle çalıştır.

Fiyat okuma için Node 20 veya üstü yeterli, ek paket gerekmez:

```
node scripts/update.mjs
```

Arayüz için Node 22.12 veya üstü gerekir:

```
npm install
npm run dev        # geliştirme
npm run build      # dist/ klasörüne derler
node scripts/sun.mjs   # derlenen siteyi http://localhost:4180 adresinde açar
npm test           # veri denetimi ve tarayıcı testleri
```

## Yeni satıcı eklemek

`config/kaynaklar.json` dosyasına lens kimliği, satıcı adı ve ürün adresini ekle. Toplayıcı fiyatı sayfanın yapılandırılmış verisinden okur. Birden çok ürünün bulunduğu sayfalarda `ara` alanına ürün adını bulan bir düzenli ifade yazılır; eski ve yeni fiyat yan yanaysa `sira` alanı kaçıncı fiyatın okunacağını belirtir. robots.txt'nin izin vermediği sayfalar okunmaz.

## Sorumluluk

Bağımsız bir derlemedir; Fujifilm, diğer lens markaları veya satıcılarla bağlantısı yoktur. Fiyatlar bilgi amaçlıdır, satın almadan önce satıcıda teyit et. Örnek fotoğraflar Wikimedia Commons'tan yazar ve lisans bilgisiyle gösterilir.

# Fuji X lens rehberi

Türkiye'de satılan Fujifilm X uyumlu lensleri karşılaştıran, fiyatları günde üç kez kendiliğinden güncellenen açık kaynak bir rehber.

**Site:** https://fujixlens.alierenekinci.com

## Neler var?

- Lensleri odak uzaklığı ve diyaframa göre gösteren etkileşimli harita
- Tüm X-mount lensler: otofokuslu ve manuel, fiyatı bulunamayanlar dahil
- Kullanım amacı, marka ve seri, tür ve alt tür, diyafram, odak uzaklığı, fiyat, ağırlık ve özelliğe göre filtre; gruplama, karşılaştırma ve alışveriş listesi
- Her lens için teknik özellikler, kadraj çizimi ve açık lisanslı örnek fotoğraflar
- Satıcı fiyatları, fiyat geçmişi ve anlık fırsatlar

## Nasıl çalışır?

1. GitHub Actions her gün Türkiye saatiyle 09:10, 14:10 ve 20:10'da satıcı sayfalarını okur.
2. Fiyatlar, geçmiş ve fırsatlar `site/data` klasörüne yazılır.
3. Site GitHub Pages'te yeniden yayınlanır.

GitHub zamanlanmış çalışmaları geciktirebilir.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `config/kaynaklar.json` | Okunan satıcı sayfaları |
| `config/tarama.json` | Fiyatı bulunamayan lensler için satıcı taramasının kaydı |
| `config/ayarlar.json` | Fırsat eşikleri ve isteğe bağlı hedef fiyatlar |
| `site/data/lenses.json` | Lensler ve teknik özellikler |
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

## Kendi kopyanı çalıştırmak

1. Depoyu çatalla veya kopyala.
2. **Settings > Pages > Source** bölümünde **GitHub Actions** seç.
3. **Actions** sekmesinden iş akışını bir kez elle çalıştır.

Yerelde okuma için Node 20 veya üstü yeterli, ek paket gerekmez:

```
node scripts/update.mjs
```

## Yeni satıcı eklemek

`config/kaynaklar.json` dosyasına lens kimliği, satıcı adı ve ürün adresini ekle. Toplayıcı fiyatı sayfanın yapılandırılmış verisinden okur. Birden çok ürünün bulunduğu sayfalarda `ara` alanına ürün adını bulan bir düzenli ifade yazılır; eski ve yeni fiyat yan yanaysa `sira` alanı kaçıncı fiyatın okunacağını belirtir. robots.txt'nin izin vermediği sayfalar okunmaz.

## Sorumluluk

Bağımsız bir derlemedir; Fujifilm, diğer lens markaları veya satıcılarla bağlantısı yoktur. Fiyatlar bilgi amaçlıdır, satın almadan önce satıcıda teyit et. Örnek fotoğraflar Wikimedia Commons'tan yazar ve lisans bilgisiyle gösterilir.

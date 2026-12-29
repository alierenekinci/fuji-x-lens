import { siteTests } from 'avlu-kit/test'
import { SAYFALAR } from '../site/src/sayfalar'

/** Görünüm ve yapı denetimi: her sayfa 11 ekran boyunda, iki temada ölçülür. Sayfa listesi sitenin kendi listesidir. */
siteTests({
  pages: Object.values(SAYFALAR).map((s) => ({ name: s.dosya, path: `/${s.dosya}` })),
})

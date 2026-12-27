import type { ComponentType } from 'react'
import { renderToString } from 'react-dom/server'
import { dosya, Uygulama } from './uygulama'

export { SAYFALAR } from './sayfalar'
const sayfalar = import.meta.glob<{ default: ComponentType }>(['./sayfalar/*.tsx', './yazilar/*.tsx', '!./yazilar/parcalar.tsx'], { eager: true })
/** Veri gelmeden önceki hali: başlıklar ve yazılar HTML'de durur, arama motoru okur. */
export const ciz = (sayfa: string) => renderToString(<Uygulama sayfa={sayfa} Icerik={sayfalar[dosya(sayfa)]!.default} />)

import type { ComponentType } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './stil.css'
import { dosya, Uygulama } from './uygulama'

const sayfalar = import.meta.glob<{ default: ComponentType }>(['./sayfalar/*.tsx', './yazilar/*.tsx', '!./yazilar/parcalar.tsx'])
const kok = document.getElementById('kok')!
const sayfa = document.documentElement.dataset.sayfa!
const { default: Icerik } = await sayfalar[dosya(sayfa)]!()
const agac = <Uygulama sayfa={sayfa} Icerik={Icerik} />
if (kok.firstElementChild) hydrateRoot(kok, agac)
else createRoot(kok).render(agac)

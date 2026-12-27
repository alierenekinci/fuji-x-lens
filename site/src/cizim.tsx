import type { Lens, Makine } from '../cekirdek.js'
import { nf } from '../cekirdek.js'

const govde = 'fill-[color-mix(in_oklab,var(--avlu-ink)_78%,var(--avlu-ground))]'
const metal = 'fill-line-strong'

/** Ürün görseli yoksa lensin gerçek en-boy oranına göre çizimi */
export function LensCizim({ l }: { l: Lens }) {
  const [D = 66, H = 60] = (l.s?.d || `66x${Math.round(40 + l.z * 0.35 + 20 / l.o)}`).split('x').map(Number)
  const k = 84 / Math.max(D, H, 70), w = Math.max(20, D * k), h = Math.max(12, H * k), x = 50 - w / 2, y = 52 - h / 2
  return (
    <svg viewBox="0 0 100 104" role="img" aria-label={`${l.full} temsili çizimi`} className="absolute inset-0 size-full p-1.5">
      <rect x={x + w * 0.1} y={y + h - 1} width={w * 0.8} height="5" rx="1" className={metal} />
      <rect x={x} y={y} width={w} height={h} rx={Math.min(4, h / 5)} className={govde} />
      {h > 26 && Array.from({ length: Math.floor(w / 4) }, (_, i) => <path key={i} d={`M${x + 2 + i * 4} ${y + h * 0.3}v${h * 0.26}`} className="stroke-line-strong" strokeWidth="1.4" />)}
      {l.x.ring && h > 26 ? <path d={`M${x} ${y + h * 0.78}h${w}`} className="stroke-accent" strokeWidth="1.8" /> : null}
      <text x="50" y={y + (h > 26 ? h * 0.2 : h / 2 + 3)} textAnchor="middle" fontSize="8" fontWeight="700" className="fill-ground">{nf(l.a)}{l.a !== l.z ? `-${l.z}` : ''}</text>
    </svg>
  )
}

/** Temsili makine çizimi: gövde stili, vizör ve lens yuvası */
export function MakineCizim({ m }: { m: Makine }) {
  const dslr = m.stil === 'dslr', W = m.kucuk ? 70 : 78, x = 50 - W / 2, y = dslr ? 40 : 36, H = m.sabit ? 30 : 34
  return (
    <svg viewBox="0 0 100 104" role="img" aria-label={`${m.full} temsili çizimi`} className="absolute inset-0 size-full p-1.5">
      {dslr ? <path d={`M38 ${y}l4-12h16l4 12z`} className={govde} /> : null}
      <rect x={x} y={y} width={W} height={H} rx="5" className={govde} />
      {!dslr && (m.vf || m.ovf) ? <rect x={x + 4} y={y + 4} width="12" height="7" rx="1.5" className={metal} /> : null}
      <rect x={m.sabit ? 40 : 37} y={y + H} width={m.sabit ? 20 : 26} height={m.sabit ? 5 : 12} rx="2" className={metal} />
      <circle cx="50" cy={y + H / 2 + 2} r={m.sabit ? 9 : 11} fill="none" strokeWidth="2" className="stroke-line-strong" />
      <text x="50" y={y - (dslr ? 16 : 5)} textAnchor="middle" fontSize="9" fontWeight="700" className="fill-ink">{m.n}</text>
    </svg>
  )
}

/** Diyafram çizimi: açıklıkların gerçek oranı ve yaprak sayısı */
export function Iris({ l }: { l: Lens }) {
  const acik = l.e === l.o ? l.o : l.e, mm = (n: number) => l.z / n, min = l.x.min ?? 0, b = l.x.bl ?? 0
  const adimlar = [acik, ...(min > acik ? [...(acik < 4 && min > 8 ? [5.6] : []), min] : [])]
  return (
    <div className="flex gap-4">
      {adimlar.map((n, i) => {
        const r = Math.max(1.4, (34 * mm(n)) / mm(acik))
        const p = b >= 3 && i ? Array.from({ length: b }, (_, j) => { const a = (j / b) * 2 * Math.PI - Math.PI / 2; return [50 + r * Math.cos(a), 50 + r * Math.sin(a), 50 + 41 * Math.cos(a + 1.1), 50 + 41 * Math.sin(a + 1.1)].map((v) => v.toFixed(1)) }) : null
        return (
          <figure key={n} className="max-w-32 flex-1 text-center">
            <svg viewBox="0 0 100 100" aria-hidden="true" className="w-full">
              <circle cx="50" cy="50" r="46" className="fill-line" />
              <circle cx="50" cy="50" r="41" className="fill-[#34393f]" />
              {p?.map((v, j) => <path key={j} d={`M${v[0]} ${v[1]}L${v[2]} ${v[3]}`} stroke="#737b84" />)}
              {p ? <polygon points={p.map((v) => `${v[0]},${v[1]}`).join(' ')} className="fill-[#efeaff]" /> : <circle cx="50" cy="50" r={r} className="fill-[#efeaff]" />}
            </svg>
            <figcaption className="mt-2 text-caption text-ink-2"><b className="font-semibold text-ink">F{n}</b> {i === 0 ? 'en açık' : i === adimlar.length - 1 ? 'en kısık' : ''}</figcaption>
          </figure>
        )
      })}
    </div>
  )
}

/** Kadraj çizimlerinin ortak sahnesi; sayfada bir kez bulunur */
export function Sahne() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stopColor="#5f8fb0" /><stop offset="1" stopColor="#f1cfae" /></linearGradient>
      <symbol id="scene" viewBox="0 0 900 600" overflow="visible">
        <path fill="url(#sky)" d="M-50-50H950V430H-50z" /><circle cx="640" cy="250" r="34" fill="#fbe9cf" /><path fill="#a9b5bd" d="M-50 400C80 290 170 330 260 285S420 350 520 330 700 260 950 345V440H-50z" /><path fill="#3f6f88" d="M-50 385H950V650H-50z" /><path fill="#e9c9ac" opacity=".5" d="M560 392h170l-30 8h-110zM590 420h130l-20 7h-90z" /><path fill="#4b4a45" d="M300 400C350 360 400 345 450 345S560 362 620 400z" /><path fill="#363530" d="M450 345C500 345 560 362 620 400H470z" /><path fill="#f5f1ea" d="M437 346L442 290H458L463 346z" /><path fill="#cfc9bf" d="M452 290h6l5 56h-9z" /><path fill="#c9271b" d="M440.500 310h19l1.500 14h-22z" /><path fill="#26282a" d="M439 287h22v3h-22z" /><path fill="#ffdf8f" d="M443.500 277h13v10h-13z" /><path stroke="#26282a" strokeWidth=".7" fill="none" d="M443.500 277v10M447.800 277v10M452.200 277v10M456.500 277v10M439 287v-4h22v4" /><path fill="#c9271b" d="M441.500 277L450 269.500 458.500 277z" /><circle cx="450" cy="268.500" r="1.100" fill="#26282a" /><path fill="#26282a" d="M446.500 300h3v5h-3zM447 331h3.500v6H447z" /><path fill="#f5f1ea" d="M150 408h62l-10 13h-42z" /><path fill="#fff" d="M182 345v60h-28zM186 360v45h22z" /><path fill="#2b3a30" d="M-50 520C120 470 260 500 400 525S760 480 950 520V650H-50z" />
      </symbol></defs></svg>
  )
}

export function Kadraj({ f }: { f: number }) {
  const w = (900 * 8) / Math.max(f, 8), h = (w * 2) / 3
  return (
    <figure>
      <svg viewBox={`${450 - w / 2} ${300 - h / 2} ${w} ${h}`} role="img" aria-label={`${nf(f)} mm kadraj çizimi`} className="aspect-3/2 w-full rounded-field"><use href="#scene" width="900" height="600" /></svg>
      <figcaption className="mt-1.5 text-caption text-ink-2">{nf(f)} mm ile görünen alan</figcaption>
    </figure>
  )
}

import { useCallback, useState } from 'react'
import { playPull } from '../utils/audio'

type SheetStyle = React.CSSProperties & {
  '--cp'?: string
  '--rot'?: string
  '--a1'?: string
  '--a2'?: string
}

interface PileSheet {
  id: number
  style: SheetStyle
}

type Phase = 'idle' | 'pulling' | 'reset'

const MAX_PILE_SIZE = 400 // cap DOM nodes during a very long session
const PULL_ANIM_MS = 430

const RISING_CLIP = 'polygon(9% 3%, 40% 0%, 72% 2%, 96% 5%, 98% 34%, 95% 66%, 100% 100%, 0% 100%, 3% 68%, 1% 36%)'
const NEXT_CLIP = 'polygon(6% 4%, 38% 1%, 70% 3%, 97% 2%, 99% 36%, 96% 68%, 100% 100%, 0% 100%, 2% 66%, 4% 34%)'
const SLOT_ANGLE_A = '104deg'
const SLOT_ANGLE_B = '119deg'

// The pile the scene starts with -- fixed position/shape, never re-randomized.
const FALLEN_SHEETS: SheetStyle[] = [
  {
    left: '16%',
    bottom: '34px',
    width: '176px',
    height: '150px',
    zIndex: 1,
    transform: 'rotate(-14deg)',
    '--cp':
      'polygon(2.4% 3.1%, 34% 0.8%, 68% 2.2%, 97.6% 1.4%, 98.8% 36%, 97% 70%, 99% 97.2%, 66% 98.6%, 32% 99.4%, 1.2% 96.8%, 2.8% 68%, 0.9% 34%)',
    '--a1': '99deg',
    '--a2': '116deg',
  },
  {
    left: '30%',
    bottom: '12px',
    width: '166px',
    height: '142px',
    zIndex: 2,
    transform: 'rotate(9deg)',
    '--cp':
      'polygon(1.1% 1.6%, 34% 2.8%, 68% 0.9%, 98.4% 3.2%, 97.2% 36%, 99.1% 70%, 97.8% 98.4%, 66% 97.1%, 32% 98.8%, 2.6% 99%, 1.4% 68%, 3% 34%)',
    '--a1': '122deg',
    '--a2': '71deg',
  },
  {
    right: '26%',
    bottom: '44px',
    width: '158px',
    height: '136px',
    zIndex: 3,
    transform: 'rotate(-3deg)',
    '--cp':
      'polygon(3% 2.2%, 34% 1.1%, 68% 3%, 96.9% 2.6%, 99% 36%, 97.4% 70%, 98.2% 96.9%, 66% 99.2%, 32% 97.4%, 0.8% 98.2%, 3.2% 68%, 1.6% 34%)',
    '--a1': '87deg',
    '--a2': '131deg',
  },
  {
    right: '13%',
    bottom: '8px',
    width: '172px',
    height: '146px',
    zIndex: 4,
    transform: 'rotate(21deg)',
    '--cp':
      'polygon(1.8% 2.9%, 34% 1.4%, 68% 1.2%, 98.9% 2.1%, 97.6% 36%, 98.4% 70%, 96.8% 98.9%, 66% 97.6%, 32% 98.2%, 2.1% 97.4%, 0.9% 68%, 2.4% 34%)',
    '--a1': '111deg',
    '--a2': '64deg',
  },
]

let nextId = 0

function rand(min: number, max: number) {
  return min + Math.random() * (max - min)
}

// Rectangle with softly jittered corners -- reads as a slightly crumpled
// sheet rather than a stamped-out oval. Every dropped tissue gets its own.
function randomSheetClipPath(): string {
  const near = () => rand(0, 3.2).toFixed(1)
  const far = () => (100 - rand(0, 3.2)).toFixed(1)
  return (
    `polygon(${near()}% ${near()}%, 34% ${near()}%, 68% ${near()}%, ${far()}% ${near()}%, ` +
    `${far()}% 36%, ${far()}% 70%, ${far()}% ${far()}%, ` +
    `66% ${far()}%, 32% ${far()}%, ${near()}% ${far()}%, ${near()}% 68%, ${near()}% 34%)`
  )
}

function PileLayers() {
  return (
    <>
      <div className="sheet-base" />
      <div className="sheet-ply" />
      <div className="sheet-crease" />
      <div className="sheet-crease-band" />
      <div className="sheet-shade" />
    </>
  )
}

function BoxNextLayers() {
  return (
    <>
      <div className="box-sheet-base" />
      <div className="box-sheet-ply" />
      <div className="box-sheet-crease" />
      <div className="box-next-shade" />
    </>
  )
}

function BoxRisingLayers() {
  return (
    <>
      <div className="box-sheet-base" />
      <div className="box-sheet-ply" />
      <div className="box-sheet-crease" />
      <div className="box-rising-crease-band" />
      <div className="box-rising-shade" />
    </>
  )
}

export function TissueBox() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [pile, setPile] = useState<PileSheet[]>([])
  const [count, setCount] = useState(FALLEN_SHEETS.length)

  const pull = useCallback(() => {
    if (phase !== 'idle') return
    playPull()
    setPhase('pulling')

    setTimeout(() => {
      const rot = rand(-26, 26)
      const style: SheetStyle = {
        left: `${rand(8, 78)}%`,
        bottom: `${rand(4, 120)}px`,
        width: `${Math.round(rand(180, 214))}px`,
        height: `${Math.round(rand(118, 140))}px`,
        transform: `rotate(${rot.toFixed(1)}deg)`,
        '--rot': `${rot.toFixed(1)}deg`,
        '--cp': randomSheetClipPath(),
        '--a1': `${Math.round(rand(78, 132))}deg`,
        '--a2': `${Math.round(rand(58, 136))}deg`,
      }

      setPile((prev) => {
        style.zIndex = 5 + prev.length
        const sheet: PileSheet = { id: nextId++, style }
        const trimmed = prev.length >= MAX_PILE_SIZE ? prev.slice(prev.length - MAX_PILE_SIZE + 1) : prev
        return [...trimmed, sheet]
      })
      setCount((c) => c + 1)

      // Snap the risen sheet back into the resting slot with transitions off,
      // so the next sheet can drop into its waiting position invisibly.
      setPhase('reset')
      requestAnimationFrame(() => requestAnimationFrame(() => setPhase('idle')))
    }, PULL_ANIM_MS)
  }, [phase])

  const pulling = phase === 'pulling'
  const ease = phase === 'reset' ? 'none' : 'transform .43s cubic-bezier(.34,.85,.24,1), opacity .43s ease-in'

  const risingStyle: SheetStyle = {
    transition: ease,
    transform: pulling ? 'translateX(-50%) translateY(-215px) rotate(7deg) scale(1.04)' : 'translateX(-50%) rotate(-1.2deg)',
    opacity: pulling ? 0.12 : 1,
    '--cp': RISING_CLIP,
    '--a1': SLOT_ANGLE_A,
    '--a2': SLOT_ANGLE_B,
  }

  const nextStyle: SheetStyle = {
    height: pulling ? '174px' : '62px',
    transition:
      phase === 'reset' ? 'none' : 'height .43s cubic-bezier(.34,.85,.24,1), transform .43s cubic-bezier(.34,.85,.24,1)',
    transform: pulling ? 'translateX(-50%) rotate(1.4deg) scale(0.99)' : 'translateX(-36%) rotate(3.4deg) scale(0.96)',
    '--cp': NEXT_CLIP,
    '--a1': SLOT_ANGLE_A,
    '--a2': SLOT_ANGLE_B,
  }

  return (
    <div className="scene">
      <div className="floor-shade" />

      <div className="scene-header">
        <div className="eyebrow">YOUR TISSUE</div>
        <div className="hint">click the sheet to pull &nbsp;·&nbsp; pulled: {count}</div>
      </div>

      <div className="floor">
        {FALLEN_SHEETS.map((style, i) => (
          <div key={`fallen-${i}`} className="sheet pile-tissue" style={style}>
            <PileLayers />
          </div>
        ))}
        {pile.map((s) => (
          <div key={s.id} className="sheet pile-tissue" style={s.style}>
            <PileLayers />
          </div>
        ))}
      </div>

      <div className="box">
        <div className="sheet box-sheet-next" style={nextStyle}>
          <BoxNextLayers />
        </div>

        <div className="sheet box-sheet-rising" style={risingStyle} onClick={pull}>
          <BoxRisingLayers />
        </div>

        <div className="box-lid">
          <div className="box-lid-bg" />
          <div className="box-slot" />
          <div className="box-slot-shade">
            <div className="box-slot-shade-inner" />
          </div>
          <div className="box-slot-ring" />
        </div>

        <div className="box-slot-lip">
          <div className="box-slot-lip-bg" />
          <div className="box-slot-lip-shade" />
        </div>

        <div className="box-front">
          <div className="box-front-top-shade" />
          <div className="box-front-bottom-shade" />
          <div className="box-front-label">
            <span className="brand">YOUR TISSUE</span>
            <span className="spec">2-PLY · 200 SHEETS</span>
          </div>
          <div className="box-front-dot" />
        </div>

        <div className="box-contact-shadow" />
      </div>
    </div>
  )
}

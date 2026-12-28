import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { gsap } from 'gsap'
import { asset, publicFile } from './content'

const images = ['default', 'thinking', 'cooking', 'celebration', 'sleep'].map(
  name => publicFile(`assets/lico-wheel/lico-${name}.png`),
)
const plate = publicFile('assets/lico-wheel/ceramic-plate.png')
const count = images.length
const plateSlots = [-1, 0, 1, 2]

// Torso bounds measured on a 250 × 250 grid over each PNG.
// The bounds cover the black and red-yellow body, excluding appendages and effects.
const torsoBounds = [
  [1, 238, 1, 235],
  [42, 214, 71, 216],
  [35, 213, 91, 219],
  [52, 186, 97, 241],
  [13, 233, 51, 242],
]
const timerTorso = torsoBounds[4]
const characterStyles = torsoBounds.map(([left, right, top, bottom]) => ({
  '--lico-image-scale': (timerTorso[1] - timerTorso[0]) / (right - left),
  '--lico-image-offset': `-${(left + right) / 5}% -${(top + bottom) / 5}%`,
}) as CSSProperties)

// Each entry contains a mode name, user message, and Li’Co reply.
const copy = {
  en: [
    ['Default Mode', 'What should I make for dinner?', 'Let’s see what you have on hand and find something that feels right.'],
    ['Thinking Mode', 'I’ve only got eggs and leftover rice. Any ideas?', 'How about egg fried rice? If you’ve got a few veggies, toss them in too!'],
    ['Cooking Mode', 'The pan is warm. What’s next?', 'Add the eggs and stir gently until they’re just set.'],
    ['Celebration Mode', 'Dinner’s done!', 'You made it! Take a moment to enjoy what you cooked.'],
    ['Cooking Timer Mode', 'Can you set a timer for five minutes?', 'Five minutes it is. I’ll give you a nudge when time’s up!'],
  ],
  zh: [
    ['默认模式', '今晚做什么好呢？', '先看看手边有哪些食材，再挑一道你想吃的吧。'],
    ['思考模式', '只剩鸡蛋和隔夜饭了，有什么点子？', '做个蛋炒饭怎么样？有剩下的蔬菜也可以一起加进去！'],
    ['烹饪模式', '锅热了，接下来呢？', '把鸡蛋倒进去，轻轻搅拌，等它刚刚凝固就好。'],
    ['庆祝模式', '晚饭做好啦！', '你做到了！现在就好好享受自己做的这一餐吧。'],
    ['烹饪计时模式', '可以帮我计时五分钟吗？', '五分钟，没问题。时间到了我会提醒你！'],
  ],
}

type Drag = { id: number; y: number; start: number; moved: boolean }
const wrap = (index: number) => gsap.utils.wrap(0, count, index)

export function LiCoWheel({ lang }: { lang: keyof typeof copy }) {
  const modes = copy[lang]
  const showcase = useRef<HTMLDivElement>(null)
  const wheel = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState(0)
  const [selected, setSelected] = useState(0)
  const motion = useRef({ position: 0 })
  const drag = useRef<Drag | null>(null)
  const suppressClick = useRef(false)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    const display = showcase.current
    const orbit = wheel.current
    if (!display || !orbit) return
    const update = () => {
      const bounds = orbit.getBoundingClientRect()
      const center = bounds.top - display.getBoundingClientRect().top + bounds.height / 2
      display.style.setProperty('--lico-wheel-center', center + 'px')
    }
    const observer = new ResizeObserver(update)
    observer.observe(display)
    observer.observe(orbit)
    update()
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const state = motion.current
    return () => { gsap.killTweensOf(state) }
  }, [])

  function snap(target: number) {
    const state = motion.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setSelected(wrap(target))
    gsap.to(state, {
      position: target,
      overwrite: true,
      duration: reduced ? 0 : 0.48,
      ease: 'power3.out',
      onUpdate: () => setPosition(state.position),
    })
  }

  function select(index: number) {
    const current = motion.current.position
    snap(index + count * Math.round((current - index) / count))
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return
    suppressClick.current = false
    gsap.killTweensOf(motion.current)
    drag.current = { id: event.pointerId, y: event.clientY, start: motion.current.position, moved: false }
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current
    if (!gesture || gesture.id !== event.pointerId) return
    const distance = event.clientY - gesture.y
    if (!gesture.moved) {
      if (Math.abs(distance) < 6) return
      gesture.moved = true
      suppressClick.current = true
      event.currentTarget.setPointerCapture(event.pointerId)
      setDragging(true)
    }
    const step = event.currentTarget.clientHeight / 4
    motion.current.position = gesture.start - distance / step
    setPosition(motion.current.position)
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current
    if (!gesture || gesture.id !== event.pointerId) return
    drag.current = null
    setDragging(false)
    snap(Math.round(motion.current.position))
  }

  const [name, user, reply] = modes[selected]
  return (
    <div className="lico-showcase" ref={showcase}>
      <div className="lico-selector">
        <div
          className="lico-wheel"
          ref={wheel}
          role="group"
          aria-label={lang === 'zh' ? 'Li’Co 模式轮盘' : 'Li’Co mode wheel'}
          aria-describedby="lico-wheel-hint"
          data-dragging={dragging}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={finish}
          onPointerCancel={finish}
          onLostPointerCapture={finish}
          onPointerLeave={event => {
            if (!drag.current?.moved) finish(event)
          }}
          onClickCapture={event => {
            if (suppressClick.current && event.detail > 0) event.stopPropagation()
          }}
          onKeyDown={event => {
            if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
            event.preventDefault()
            const next = wrap(selected + (event.key === 'ArrowDown' ? 1 : -1))
            select(next)
            event.currentTarget.querySelector<HTMLButtonElement>(`[data-mode="${next}"]`)
              ?.focus({ preventScroll: true })
          }}
        >
          <p id="lico-wheel-hint" className="lico-wheel-hint">
            <img src={asset('tomato')} alt="" draggable={false} />
            {lang === 'zh' ? '上下拖动或点选餐盘' : 'Drag up or down, or select a plate'}
          </p>
          {plateSlots.map(offset => {
            // The rear slot can change modes while fully outside the clipped wheel.
            const slot = Math.round(position) + offset
            const index = wrap(slot)
            const [label] = modes[index]
            const angle = (slot - position) * Math.PI / 2
            const depth = Math.cos(angle)
            const side = Math.sin(angle)
            const x = 54 + 23 * depth - 126 * Math.min(0, depth) ** 2
            const offscreen = x <= -23
            const opacity = gsap.utils.clamp(0, 1, (x + 23) / 38)
            return (
              <button
                key={slot}
                type="button"
                className="lico-plate"
                data-mode={index}
                aria-label={label}
                aria-pressed={index === selected}
                tabIndex={offscreen ? -1 : undefined}
                onClick={() => select(index)}
                onFocus={event => {
                  if (x <= 0 && event.currentTarget.matches(':focus-visible')) select(index)
                }}
                style={{
                  left: x + '%',
                  top: 50 + 32 * side + '%',
                  translate: '-50% -50%',
                  opacity,
                  visibility: offscreen ? 'hidden' : undefined,
                  pointerEvents: opacity < 0.35 ? 'none' : undefined,
                  zIndex: Math.round(10 * (depth + 1)),
                }}
              >
                <img src={plate} alt="" draggable={false} />
                <img className="lico-plate-character" src={images[index]} style={characterStyles[index]} alt="" draggable={false} />
              </button>
            )
          })}
        </div>
      </div>
      <div className="lico-display" aria-live="polite" aria-atomic="true">
        <div className="lico-mode" key={selected}>
          <div className="bubbles">
            <div className="lico-dialogue">
              <p>{user}</p>
              <p>{reply}</p>
            </div>
            <div className="lico-portrait">
              <img src={images[selected]} style={characterStyles[selected]} alt="" draggable={false} />
            </div>
          </div>
          <div className="lico-mode-caption">
            <h3>{name}</h3>
          </div>
        </div>
      </div>
    </div>
  )
}

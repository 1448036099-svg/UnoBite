import { useState, useRef, useEffect } from 'react'
import { asset, characters, publicFile, type Strings } from './content'

export function Icon({
  name,
}: {
  name: 'play' | 'menu' | 'close' | 'phone' | 'stack' | 'back' | 'next' | 'up'
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === 'play' ? (
        <path
          fill="currentColor"
          stroke="none"
          d="M5.7 4.8c0-1.6 1.45-2.42 2.85-1.62l12.08 7.19c1.2.74 1.2 2.53 0 3.26L8.55 20.82c-1.4.8-2.85-.02-2.85-1.62Z"
        />
      ) : name === 'stack' ? (
        <>
          <rect x="2" y="6" width="17" height="14" rx="3" />
          <path d="M6 3h11q5 0 5 5v8M5 16l3.5-3.5 2.5 2.3 2-1.9 3 3" />
        </>
      ) : name === 'phone' ? (
        <>
          <rect x="5.6" y="1.8" width="12.8" height="20.4" rx="3.1" />
          <path d="M10.5 19.2h3" />
        </>
      ) : (
        <path
          d={
            name === 'menu'
              ? 'M2 8h20M2 16h20'
              : name === 'close'
                ? 'M5 5l14 14M5 19L19 5'
                : name === 'up'
                  ? 'm6 15 6-6 6 6'
                  : name === 'back'
                    ? 'm15 6-6 6 6 6'
                    : 'm9 6 6 6-6 6'
          }
        />
      )}
    </svg>
  )
}

function StatusBar() {
  return (
    <div aria-hidden="true" className="status">
      <span>9:41</span>
      <svg viewBox="0 0 72 14" fill="currentColor">
        <path d="M0 10q0-1 1-1h1.4q1 0 1 1v2q0 1-1 1H1q-1 0-1-1Zm5-3q0-1 1-1h1.4q1 0 1 1v5q0 1-1 1H6q-1 0-1-1Zm5-2q0-1 1-1h1.4q1 0 1 1v7q0 1-1 1H11q-1 0-1-1Zm5-3q0-1 1-1h1.4q1 0 1 1v10q0 1-1 1H16q-1 0-1-1Z" />
        <path d="M23 4q8.5-7 17 0l-2 2q-6.5-5.3-13 0Zm3.3 3.4q5.2-4.5 10.4 0l-2 2q-3.2-2.7-6.4 0Zm3.2 3.3q2-1.8 4 0l-2 2.1Z" />
        <rect
          x="45"
          y="1.5"
          width="23"
          height="11"
          rx="3"
          fill="none"
          stroke="currentColor"
          opacity=".72"
        />
        <rect x="46.6" y="3.1" width="19.8" height="7.8" rx="1.5" />
        <path d="M69.3 5q3 2 0 4Z" />
      </svg>
    </div>
  )
}

const homeScreen = publicFile('assets/home.png')

function HomeScreen({ label }: { label: string }) {
  return (
    <>
      <div className="home-scroll" role="region" aria-label={label} tabIndex={0}>
        <div className="home-content">
          <img
            src={homeScreen}
            alt="Good morning! Expiring Soon, Recommendation, Today's Meal Plan, Shopping List"
            width={393}
            height={1545}
            draggable={false}
            fetchPriority="high"
          />
        </div>
      </div>
      <div className="home-navigation">
        <img src={homeScreen} alt="Home, Fridge, Recipes, My" width={393} height={1545} draggable={false} />
      </div>
      <StatusBar />
    </>
  )
}

const welcomeLayers = ['fruit', 'decoration', 'lico', 'pumpkin', 'button', 'tomato', 'citrus']

function WelcomeScreen() {
  return (
    <div className="welcome-screen" role="img" aria-label="UnoBite">
      {welcomeLayers.map((layer) => (
        <img
          key={layer}
          className={`ui welcome-layer welcome-layer--${layer}`}
          src={asset(`welcome-${layer}`)}
          alt=""
          draggable={false}
        />
      ))}
    </div>
  )
}

export function Phone({
  screen,
  alt,
  sequence,
  step = 0,
  advance,
}: {
  screen: string
  alt: string
  sequence?: string[]
  step?: number
  advance?: { label: string; onClick: () => void }
}) {
  return (
    <div className="device">
      <i className="side switch" />
      <i className="side vol" />
      <i className="side down" />
      <i className="side power" />
      <div className="glass">
        {(sequence || [screen]).map((src, i) => (
          <div
            className={'screen-layer screen-' + src + (i === step ? ' current' : '')}
            key={src}
            aria-hidden={i !== step}
            inert={i !== step}
          >
            {src === 'home' ? <HomeScreen label={alt} /> : src === 'welcome' ? <WelcomeScreen /> : <img
              className={'ui ' + src}
              draggable={false}
              src={asset(src)}
              alt={alt}
              loading={sequence ? 'lazy' : 'eager'}
              fetchPriority={sequence ? 'auto' : 'high'}
            />}
            {['recipe', 'cook', 'browse', 'shopping'].includes(src) && <StatusBar />}
            {src === 'recipe' && (
              <img className="recipe-actions" alt="" loading="lazy" src={asset('recipe')} />
            )}
            {src === 'scan' && <i className="scan-bar" />}
          </div>
        ))}
        <span className="island" aria-hidden="true" />
        {advance && (
          <button
            type="button"
            className="screen-advance"
            data-screen={screen}
            aria-label={advance.label}
            onClick={advance.onClick}
          />
        )}
      </div>
    </div>
  )
}

export function LiCo({ t, hero = false }: { t: Strings; hero?: boolean }) {
  const [state, set] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (hero || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const actor = document.querySelector('.character.free')
    if (!actor) return
    let loop: ReturnType<typeof setInterval> | undefined
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(loop)
      if (entry.isIntersecting) {
        loop = setInterval(() => {
          if (!document.hidden && !timer.current) set((v) => (v + 1) % characters.length)
        }, 3200)
      }
    })
    observer.observe(actor)
    return () => {
      clearInterval(loop)
      observer.disconnect()
    }
  }, [hero])
  function greet() {
    clearTimeout(timer.current)
    if (hero && window.AudioContext) {
      try {
        const ctx = new AudioContext()
        const tone = ctx.createOscillator()
        const gain = ctx.createGain()
        const now = ctx.currentTime
        tone.frequency.setValueAtTime(490, now)
        tone.frequency.exponentialRampToValueAtTime(840, now + 0.085)
        gain.gain.setValueAtTime(0.001, now)
        gain.gain.exponentialRampToValueAtTime(0.062, now + 0.018)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.165)
        tone.connect(gain).connect(ctx.destination)
        tone.onended = () => {
          void ctx.close()
        }
        tone.start()
        tone.stop(now + 0.18)
      } catch {}
    }
    set((v) => (v + 1) % characters.length)
    timer.current = setTimeout(() => {
      set(0)
      timer.current = undefined
    }, 4600)
  }
  return (
    <button
      type="button"
      className={'character ' + (hero ? 'peek' : 'free')}
      onClick={greet}
      aria-label={t.react}
    >
      <span className="faces">
        {characters.map((n, i) => (
          <img
            key={n}
            src={asset(n)}
            data-face={n}
            className={i === state ? 'active' : ''}
            alt=""
            draggable={false}
            loading={i ? 'lazy' : 'eager'}
          />
        ))}
      </span>
      {hero && (
        <svg className="rays" aria-hidden="true" width="52" height="43" viewBox="0 0 52 43">
          <path
            d="M4 22Q3 11 8 3M18 27Q24 14 37 8M27 39Q35 35 48 35"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="4.3"
          />
        </svg>
      )}
    </button>
  )
}

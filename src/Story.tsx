import { useEffect, useRef, useState, type RefObject } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { asset, film, chapters, contact, publicFile, type Strings } from './content'
import { Phone, Icon } from './Product'
import { LiCoWheel } from './LiCoWheel'

type TextProps = { t: Strings }
const planningOrbit: ReadonlyArray<[
  emoji: string,
  angle: number,
  scale: number,
  placement?: { offsetX?: number; rotation?: number },
]> = [
  ['🍤', -114, 0.6],
  ['🥦', -80, 1.55],
  ['🍏', -39, 0.98, { rotation: -16 }],
  ['😋', 7, 1.35, { rotation: 14 }],
  ['🥑', 51, 1.18],
  ['🧀', 123, 0.86, { offsetX: -6 }],
]
const ruleArt = [
  'assets/lico-wheel/lico-cooking.png',
  'assets/lico-wheel/lico-thinking.png',
  'assets/lico-wheel/lico-celebration.png',
].map(publicFile)

export function playVideo(player: HTMLVideoElement) {
  if (player.ended) player.currentTime = 0
  // Keep play in the original input event for Safari. Native controls remain available if denied.
  player.controls = true
  void player.play().catch(() => {
    player.controls = true
  })
}
export function Journey({ video, t }: TextProps & { video: RefObject<HTMLVideoElement | null> }) {
  const [state, set] = useState<'poster' | 'view' | 'end' | 'error'>('poster')
  useEffect(() => {
    const player = video.current!
    let seen = false
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio > 0.28) seen = true
        else if (!entry.isIntersecting && seen && !document.fullscreenElement) {
          seen = false
          player.pause()
        }
      },
      { threshold: [0, 0.3] },
    )
    observer.observe(player)
    return () => observer.disconnect()
  }, [video])
  return (
    <section id="journey" className="journey" aria-labelledby="movie-title">
      <div className="film-title">
        <h2 id="movie-title">{t.sections[0]}</h2>
        <p>{t.filmIntro}</p>
      </div>
      <div className="film-track">
        <div className="film-wrap">
          <video
            ref={video}
            preload="metadata"
            playsInline
            controls={state === 'view'}
            aria-label={t.sections[0]}
            poster={film.poster}
            src={film.src}
            onPlay={() => set('view')}
            onEnded={() => set('end')}
            onError={() => set('error')}
          >
            <a href={film.src}>{t.download}</a>
          </video>
          {state !== 'view' && (
            <div className="film-overlay">
              {state === 'error' ? (
                <a className="pill white" href={film.src}>
                  {t.download}
                </a>
              ) : (
                <button
                  className="play"
                  aria-label={state === 'end' ? t.again : t.watch}
                  onClick={() => playVideo(video.current!)}
                >
                  <Icon name="play" />
                </button>
              )}
              <span className="duration">{film.duration}</span>
              {state === 'end' && (
                <a href="#concept" className="continue">
                  {t.sections[1]}
                  <Icon name="up" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export function Concept({ t }: TextProps) {
  return (
    <section className="concept" id="concept" aria-labelledby="concept-title">
      <p className="eyeline">{t.sections[1]}</p>
      <h2 data-reveal id="concept-title" className="manifesto">
        {t.ethos.map((word, i) => (
          <span key={i}>
            {word}
            <b>.</b>
            {i < 2 && <img loading="lazy" alt="" src={asset(i === 0 ? 'rice' : 'leaf')} />}
          </span>
        ))}
      </h2>
      <p data-reveal className="lead" lang="en">
        Bite in, Settle in.
      </p>
      <div className="brand-copy" data-reveal>
        {t.story.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </section>
  )
}

function Chapter({ index, t }: TextProps & { index: number }) {
  const meta = chapters[index],
    copy = t.features[index]
  const controls = meta.id === 'planning' ? t.mealPlanningControls
    : meta.id === 'fridge' ? t.livingFridgeControls
    : undefined
  const clickToAdvance = controls !== undefined
  const showShoppingLayout = meta.id === 'shopping'
  const showAllScreens = showShoppingLayout || meta.id === 'cooking'
  const [step, set] = useState(0)
  const scene = useRef<HTMLElement>(null)
  useEffect(() => {
    if (clickToAdvance || showAllScreens) return
    const el = scene.current!
    const mobile = () => window.matchMedia('(max-width: 760px), (max-height: 610px)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion:reduce)')
    const progress = (s: ScrollTrigger) => {
      const key = Math.min(2, Math.floor(s.progress * 3))
      set(reduced.matches ? 1 : key)
    }
    const watch = ScrollTrigger.create({
      trigger: el.closest('article')!,
      start: () =>
        mobile()
          ? 'bottom ' + Math.round(innerHeight * 0.78 + el.offsetHeight / 2 + 56) + 'px'
          : 'top 43%',
      end: () =>
        mobile()
          ? 'bottom ' + Math.round(innerHeight * 0.17 + el.offsetHeight / 2 + 56) + 'px'
          : 'bottom 65%',
      onUpdate: progress,
      onRefresh: progress,
    })
    const sync = () => progress(watch)
    sync()
    reduced.addEventListener('change', sync)
    return () => {
      watch.kill()
      reduced.removeEventListener('change', sync)
    }
  }, [clickToAdvance, showAllScreens])
  return (
    <article id={meta.id} className={'chapter ' + meta.id} aria-labelledby={meta.id + '-heading'}>
      <div className="chapter-inner">
        {meta.id === 'fridge' && (
          <div className="fridge-receipts" aria-hidden="true">
            <img className="fridge-receipt--greenleaf" src={publicFile('assets/fridge-receipt-greenleaf.png')} alt="" />
            <img className="fridge-receipt--nile" src={publicFile('assets/fridge-receipt-nile.png')} alt="" />
            <img className="fridge-receipt--freshmart" src={publicFile('assets/fridge-receipt-freshmart.png')} alt="" />
          </div>
        )}
        <div className="chapter-text" data-reveal>
          <h3 className="chapter-name" id={meta.id + '-heading'}>
            <img alt="" src={asset(meta.food)} loading="lazy" />
            {copy.name}
          </h3>
          <p className="claim">{copy.title}</p>
          <p className="copy">{copy.copy}</p>
          {meta.link && (
            <a className="pill white deep-link" href={meta.link}>
              {copy.action}
            </a>
          )}
        </div>
        {meta.id === 'cooking' ? (
          <figure className="scene cooking-scene">
            <div className="cooking-stage">
              <div className="cooking-phones">
                {meta.screens.map((screen, i) => (
                  <Phone key={screen} screen={screen} alt={copy.steps[i]} />
                ))}
              </div>
            </div>
          </figure>
        ) : (
          <figure ref={scene} className="scene">
            <div className={showShoppingLayout ? "demonstration shopping-phones" : "demonstration"}>
              {meta.id === 'planning' && (
                <div className="planning-orbit" aria-hidden="true">
                  {planningOrbit.map(([emoji, angle, scale, placement]) => {
                    const radians = angle * Math.PI / 180
                    return (
                      <span key={emoji} style={{
                        left: `${50 + 50 * Math.sin(radians) + (placement?.offsetX ?? 0)}%`,
                        top: `${50 - 50 * Math.cos(radians)}%`,
                        fontSize: `${scale}em`,
                        rotate: placement?.rotation ? `${placement.rotation}deg` : undefined,
                      }}>{emoji}</span>
                    )
                  })}
                </div>
              )}
              {!showShoppingLayout && (
                <div className="chapter-art" aria-hidden="true">
                  <svg viewBox="0 0 650 470">
                    <ellipse
                      cx="325"
                      cy="235"
                      rx="318"
                      ry="162"
                      transform={'rotate(' + (index % 2 ? 18 : -18) + ' 325 235)'}
                    />
                  </svg>
                  <img alt="" src={asset(meta.accent)} loading="lazy" />
                  <span>{copy.note}</span>
                </div>
              )}
              {showShoppingLayout ? (
                <>
                  <img
                    className="shopping-food shopping-food--salmon"
                    src={asset('shopping-salmon-bowl')}
                    alt=""
                    loading="lazy"
                  />
                  <img
                    className="shopping-food shopping-food--greens"
                    src={asset('shopping-lettuce')}
                    alt=""
                    loading="lazy"
                  />
                  <Phone screen={meta.screens[1]} alt={copy.steps[1]} />
                  <div className="shopping-cards shopping-cards--list" role="img" aria-label={copy.steps[0]}>
                    <div className="shopping-card shopping-card--ingredients" />
                    <div className="shopping-card shopping-card--add" />
                  </div>
                  <div className="shopping-cards shopping-cards--confirm" role="img" aria-label={copy.steps[2]}>
                    <div className="shopping-card shopping-card--scallions" />
                    <div className="shopping-card shopping-card--fridge" />
                  </div>
                </>
              ) : (
                <Phone
                  screen={meta.screens[step]}
                  sequence={meta.screens}
                  step={step}
                  alt={copy.steps[step]}
                  advance={controls ? {
                    label: controls[step],
                    onClick: () => set((current) => (current + 1) % meta.screens.length),
                  } : undefined}
                />
              )}
            </div>
            {!showShoppingLayout && (
              <figcaption aria-label={copy.name}>
                {copy.steps.map((label, i) => {
                  const current = step === i ? 'step' : undefined
                  return clickToAdvance ? (
                    <button key={i} type="button" aria-current={current} onClick={() => set(i)}>
                      {label}
                    </button>
                  ) : (
                    <span key={i} aria-current={current}>{label}</span>
                  )
                })}
              </figcaption>
            )}
          </figure>
        )}
      </div>
    </article>
  )
}
export function Features({ t }: TextProps) {
  return (
    <section id="features" className="chapters" aria-label={t.sections[2]}>
      <h2 className="visually-hidden">{t.sections[2]}</h2>
      {chapters.map((chapter, i) => (
        <Chapter key={chapter.id} index={i} t={t} />
      ))}
    </section>
  )
}
export function Companion({ t, lang }: TextProps & { lang: 'en' | 'zh' }) {
  return (
    <section id="meet" className="companion" aria-labelledby="meet-title">
      <div className="meet-intro">
        <h2 id="meet-title" data-reveal>
          {t.meet}
          <br />
          <span>{t.adjectives}</span>
        </h2>
        <p data-reveal>{t.meetBody}</p>
      </div>
      <div className="lico-showcase-track">
        <LiCoWheel lang={lang} />
      </div>
      <section className="rules" aria-labelledby="lico-rules-title">
        <h3 id="lico-rules-title">{t.rulesTitle}</h3>
        <ul className="rule-cards" role="list">
          {t.rules.map(([title, body], i) => (
            <li key={i} data-reveal className="rule">
              <h4>{title}</h4>
              <p>{body}</p>
              <img src={ruleArt[i]} alt="" loading="lazy" />
            </li>
          ))}
        </ul>
      </section>
    </section>
  )
}

export function Closing({ t }: TextProps) {
  const [liked, like] = useState(() => {
    try {
      return localStorage.getItem('ub.liked') === '1'
    } catch {
      return false
    }
  })
  const [message, note] = useState('')
  function toggle() {
    like(!liked)
    try {
      localStorage.setItem('ub.liked', liked ? '0' : '1')
      note(liked ? '' : t.local)
    } catch {
      note('')
    }
  }
  async function share() {
    const url = location.origin + location.pathname
    if (navigator.share) {
      try {
        await navigator.share({ title: 'UnoBite', text: t.tag, url })
        return
      } catch (e) {
        if (e instanceof Error && e.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      note(t.copied)
    } catch {
      note(t.copy + ' ' + url)
    }
  }
  return (
    <footer id="team">
      <div className="farewell">
        <img className="goodbye" src={asset('celebrate')} alt="" loading="lazy" />
        <h2 data-reveal>{t.closing}</h2>
        <p>{t.soon}</p>
        <div className="actions">
          <button className="pill white love" onClick={toggle} aria-pressed={liked}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 21 3.8 13C-3.7 5.6 6.4-1.3 12 5.8 17.6-1.3 27.7 5.6 20.2 13Z" />
            </svg>
            {liked ? t.liked : t.like}
          </button>
          <button className="pill orange" onClick={share}>
            {t.share}
          </button>
        </div>
        <small aria-live="polite">{message}</small>
      </div>
      <div className="credits">
        <a href="#top" aria-label={t.back}>
          <img src={asset('logo')} alt="UnoBite" />
          <span>AI Food Companion</span>
        </a>
        <div>
          <h3>{t.sections[4]} · AMC HKUST</h3>
          <p>Huiling Zhu, Lanxin Mu, Xiheng Chen</p>
          <p>{t.credits}</p>
          {contact && (
            <p>
              {t.contact}{' '}
              <a className="contact" href={contact}>
                {t.message}
              </a>
            </p>
          )}
        </div>
        <a className="up" href="#top" aria-label={t.back}>
          <Icon name="up" />
        </a>
      </div>
    </footer>
  )
}

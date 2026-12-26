import { useState, useRef, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { content, food, asset, sections, type Strings } from './content'
import { Phone, Icon, LiCo } from './Product'
import { useStage } from './motion'
import './style.css'
import { Journey, Concept, Features, Companion, Closing, playVideo } from './Story'
import './story.css'

function InlineFood({ t }: { t: Strings }) {
  const [index, pick] = useState(0)
  return (
    <button
      type="button"
      aria-label={t.change}
      className="inset"
      onClick={() => pick((i) => (i + 1) % food.length)}
    >
      <span aria-hidden="true">(</span>
      <span className="morsel">
        <img
          key={food[index]}
          src={asset(food[index])}
          alt=""
          draggable={false}
          fetchPriority="high"
        />
      </span>
      <span aria-hidden="true">)</span>
    </button>
  )
}

// Sprite rectangles are in pixels. Placement is relative to the full bouquet.
const vegetables = [
  { name: 'bok choy', crop: [0, 37, 467, 463], left: 3, top: 0, width: 39, angle: -8 },
  { name: 'green lettuce', crop: [762, 14, 401, 495], left: 50, top: 3, width: 37, angle: 30, clip: 'polygon(0 0, 100% 0, 100% 52%, 97% 52%, 94% 62%, 94% 82%, 100% 82%, 100% 96%, 79% 96%, 79% 100%, 7% 100%, 7% 94%, 0 94%)' },
  { name: 'spinach', crop: [1433, 536, 300, 330], left: 72, top: 55, width: 25, angle: 45, clip: 'polygon(0 24%, 32% 0, 100% 0, 100% 100%, 0 100%)' },
  { name: 'parsley', crop: [48, 500, 370, 371], left: 0, top: 34, width: 24, angle: -32 },
  { name: 'chard', crop: [446, 463, 444, 416], left: 5, top: 60, width: 29, angle: -108, clip: 'polygon(0 9%, 33% 9%, 33% 0, 100% 0, 100% 100%, 0 100%)' },
  { name: 'kale', crop: [465, 39, 297, 457], left: 21, top: 31, width: 25, angle: -38 },
  { name: 'carrot', crop: [1441, 13, 333, 601], left: 77, top: 28, width: 19, angle: 34, clip: 'polygon(0 0, 100% 0, 100% 87%, 24% 87%, 24% 100%, 0 100%, 0 51%, 23% 51%, 23% 26%, 0 26%)' },
  { name: 'red lettuce', crop: [900, 480, 515, 401], left: 60, top: 61, width: 35, angle: 32, clip: 'polygon(0 5%, 33% 5%, 33% 0, 100% 0, 100% 100%, 0 100%)' },
  { name: 'tomatoes', crop: [1145, 83, 382, 373], left: 59, top: 24, width: 21, angle: 195, clip: 'polygon(0 0, 100% 0, 100% 78%, 91% 100%, 0 100%, 0 46%, 7% 46%, 7% 20%, 0 20%)' },
]

function VegetableBouquet() {
  return (
    <div className="vegetable-bouquet" aria-hidden="true">
      {vegetables.map(({ name, crop: [x, y, width, height], left, top, width: size, angle, clip }) => (
        <span
          key={name}
          className="bouquet-vegetable"
          style={{
            left: left + '%',
            top: top + '%',
            width: size + '%',
            aspectRatio: width + ' / ' + height,
            backgroundSize: `${1774 / width * 100}% ${887 / height * 100}%`,
            backgroundPosition: `${x / (1774 - width) * 100}% ${y / (887 - height) * 100}%`,
            rotate: angle + 'deg',
            clipPath: clip,
          }}
        />
      ))}
    </div>
  )
}

function App() {
  const [lang, language] = useState<'en' | 'zh'>(() => {
    try {
      return localStorage.getItem('ub.language') === 'zh' ? 'zh' : 'en'
    } catch {
      return 'en'
    }
  })
  const [menu, expand] = useState(false)
  const [heroStarted, setHeroStarted] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  const t = content[lang]
  useStage()
  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN'
    try {
      localStorage.setItem('ub.language', lang)
    } catch {}
  }, [lang])
  useEffect(() => {
    function dismiss(e: KeyboardEvent) {
      if (e.key === 'Escape') expand(false)
    }
    window.addEventListener('keydown', dismiss)
    return () => window.removeEventListener('keydown', dismiss)
  }, [])
  function watch() {
    const player = video.current
    if (player) playVideo(player)
  }
  return (
    <>
      <header className={menu ? 'expanded' : ''}>
        <div className="bar">
          <a
            href="#top"
            className="brand"
            aria-label={'UnoBite · ' + t.back}
            onClick={() => expand(false)}
          >
            <img src={asset('logo')} alt="UnoBite" />
          </a>
          <nav id="navigation" aria-label={t.nav}>
            {sections.map((section, i) => (
              <a key={section} href={'#' + section} onClick={() => expand(false)}>
                {t.sections[i]}
              </a>
            ))}
          </nav>
          <div className="utilities">
            <div className="lang" role="group" aria-label="Language">
              <button
                lang="en"
                aria-label="English"
                aria-pressed={lang === 'en'}
                onClick={() => language('en')}
              >
                EN
              </button>
              <span>/</span>
              <button
                lang="zh-CN"
                aria-label="中文"
                aria-pressed={lang === 'zh'}
                onClick={() => language('zh')}
              >
                中
              </button>
            </div>
            <a href="#features" className="nav-try" onClick={() => expand(false)}>
              {t.explore}
            </a>
            <button
              className="burger"
              aria-controls="navigation"
              aria-expanded={menu}
              aria-label={menu ? t.close : t.menu}
              onClick={() => expand(!menu)}
            >
              <Icon name={menu ? 'close' : 'menu'} />
            </button>
          </div>
        </div>
      </header>
      {menu && <div aria-hidden="true" className="dismiss" onClick={() => expand(false)} />}
      <main id="top">
        <section className="rail" aria-label="UnoBite">
          <div className="stage">
            <div className="intro">
              <h1>
                <span className="phrase">{t.first}</span> <InlineFood t={t} />{' '}
                <span className="phrase">
                  {t.last}
                  <span className="dot">{lang === 'zh' ? '。' : '.'}</span>
                </span>
              </h1>
              <p className="subtitle">{t.tag}</p>
              <div className="actions">
                <a href="#journey" className="pill orange" onClick={watch}>
                  <Icon name="play" />
                  {t.watch}
                </a>
                <a href="#concept" className="pill white">
                  {t.sections[1]}
                </a>
              </div>
            </div>
            <div className="table">
              <div className="showcase">
                <VegetableBouquet />
                <div className="pal">
                  <LiCo t={t} hero />
                  <a className="greeting" href="#meet">
                    <span>{t.hello}</span>
                    <svg viewBox="0 0 113 70" aria-hidden="true">
                      <path d="M104 6C109 39 58 65 52 41C46 17 117 46 9 57M23 43Q14 54 6 57L23 64" />
                    </svg>
                  </a>
                </div>
                <div className="phone-hit">
                  <Phone
                    screen={heroStarted ? 'home' : 'welcome'}
                    alt={t.screen}
                    sequence={['welcome', 'home']}
                    step={heroStarted ? 1 : 0}
                    advance={heroStarted ? undefined : {
                      label: lang === 'zh' ? '开始使用 UnoBite' : 'Get Start!',
                      onClick: () => setHeroStarted(true),
                    }}
                  />
                </div>
              </div>
            </div>
            <a className="scroll-tip" href="#journey">
              <i />
              {t.scroll}
            </a>
          </div>
          <div className="opening-copy" data-reveal>
            <h2>
              {t.situation} <span>{t.question}</span>
            </h2>
            <p>{t.summary}</p>
          </div>
        </section>
        <Journey video={video} t={t} />
        <Concept t={t} />
        <Features t={t} />
        <Companion t={t} lang={lang} />
      </main>
      <Closing t={t} />
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)

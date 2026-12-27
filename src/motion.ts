import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

// Animate in normal document flow. No scroll interception or mandatory stops.
export function useStage() {
  useLayoutEffect(() => {
    const rail = document.querySelector<HTMLElement>('.rail')!
    const header = document.querySelector('header')!
    const mq = gsap.matchMedia()
    mq.add('(prefers-reduced-motion: no-preference)', () => {
      const orbit = document.querySelector<HTMLElement>('.planning-orbit')!
      const planningScene = orbit.closest<HTMLElement>('.scene')!
      const planning = document.getElementById('planning')!
      const orbitAnchor = () => `top+=${planningScene.offsetTop + orbit.offsetTop}`
      gsap.fromTo(planning, { '--planning-art-enter': 0 }, {
        '--planning-art-enter': 1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: planning,
          start: () => `${orbitAnchor()} 92%`,
          end: () => `${orbitAnchor()} 48%`,
          scrub: 0.35,
        },
      })
      gsap.fromTo(planning, { '--planning-art-exit': 0 }, {
        '--planning-art-exit': 1,
        ease: 'power1.in',
        scrollTrigger: {
          trigger: '#fridge',
          start: 'top 88%',
          end: 'top 50%',
          scrub: 0.35,
        },
      })

      const phones = document.querySelector<HTMLElement>('.shopping-phones')!
      const scene = phones.closest<HTMLElement>('.scene')!
      const sceneTop = () => scene.offsetTop + phones.offsetTop
      gsap.fromTo(
        phones,
        { '--shopping-food-progress': 0 },
        {
          '--shopping-food-progress': 1,
          ease: 'power2.out',
          scrollTrigger: {
            // Measure the scene within the chapter so sticky positioning
            // doesn't shift the scroll range during a refresh.
            trigger: '#shopping',
            start: () => `top+=${sceneTop()} 88%`,
            end: () => `top+=${sceneTop()} 52%`,
            scrub: 0.45,
          },
        },
      )
    })
    mq.add('(prefers-reduced-motion: no-preference) and (min-height: 476px)', () => {
      const context = gsap.context(() => {
        const title = gsap.timeline({ defaults: { ease: 'power3.out' } })
        title
          .from('.phrase', { autoAlpha: 0, yPercent: 25, duration: 0.8, stagger: 0.085 }, 0)
          .from('.subtitle,.actions', { autoAlpha: 0, y: 16, duration: 0.64, stagger: 0.09 }, 0.22)
          .from('.showcase', { y: 84, autoAlpha: 0, duration: 1.02 }, 0.32)
          .from('.greeting span,.greeting svg,.rays', { autoAlpha: 0, duration: 0.34 }, 0.94)
        if (window.scrollY > 40) title.progress(1)
        gsap.to('.intro', {
          yPercent: -15,
          opacity: 0.05,
          ease: 'none',
          scrollTrigger: { trigger: '.intro', start: 'top top', end: 'bottom top', scrub: true },
        })
        gsap.to('.table', {
          scale: 0.92,
          transformOrigin: '50% 50%',
          ease: 'none',
          scrollTrigger: { trigger: '.table', start: 'top 50%', end: 'top 2%', scrub: true },
        })
        gsap.fromTo(
          rail.querySelectorAll<HTMLElement>('.bouquet-vegetable, .pal'),
          {
            x: (_index: number, item: HTMLElement) =>
              (item.parentElement!.clientWidth - item.offsetWidth) / 2 - item.offsetLeft,
            y: (_index: number, item: HTMLElement) =>
              item.parentElement!.clientHeight * 0.55 - item.offsetTop - item.offsetHeight / 2,
            scale: 0.22,
            opacity: 0,
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'power2.out',
            stagger: { amount: 0.35, from: 'center' },
            scrollTrigger: {
              trigger: '.table',
              start: 'top 85%',
              end: () => 'top ' + Math.round(header.offsetHeight + innerHeight * 0.06) + 'px',
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          },
        )
        gsap.to('.scroll-tip', {
          autoAlpha: 0,
          scrollTrigger: { trigger: rail, start: 'top top', end: '+=120', scrub: true },
        })
        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
          gsap.fromTo(
            el,
            { y: 32, opacity: 0.24 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              ease: 'power2.out',
              scrollTrigger: { trigger: el, start: 'top 96%', once: true },
            },
          )
        })
        gsap.utils.toArray<HTMLElement>('.chapter').forEach((el) => {
          gsap.fromTo(
            el.querySelector('.chapter-art'),
            { rotation: -5, yPercent: 9 },
            {
              rotation: 7,
              yPercent: -9,
              ease: 'none',
              scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.4 },
            },
          )
        })
      })
      return () => context.revert()
    })
    const filmTrack = document.querySelector<HTMLElement>('.film-track')!
    const filmFrame = filmTrack.firstElementChild as HTMLElement
    const fridge = document.getElementById('fridge')!
    const receiptLayer = fridge.querySelector<HTMLElement>('.fridge-receipts')!
    const receipts = Array.from(receiptLayer.querySelectorAll('img'))
    const links = Array.from(header.querySelectorAll<HTMLAnchorElement>('nav a'))
    const parts = links.map((a) => document.getElementById(a.hash.slice(1))!)
    let request = 0
    function update() {
      request = 0
      const filmBounds = filmTrack.getBoundingClientRect()
      const navHeight = header.offsetHeight
      const distanceFromPin = Math.max(filmBounds.top, filmFrame.offsetHeight - filmBounds.bottom, 0)
      const hiddenDistance = Math.max(0, navHeight - distanceFromPin)
      header.style.setProperty('--film-nav-offset', `${-hiddenDistance}px`)
      document.documentElement.classList.toggle('film-pinned', hiddenDistance >= navHeight)
      const navBottom = navHeight - hiddenDistance
      header.toggleAttribute('data-over-receipt', receipts.some((receipt) => {
        const { top, right, bottom, left } = receipt.getBoundingClientRect()
        return top < navBottom && bottom > navBottom && right > 0 && left < window.innerWidth
      }))
      let current = -1
      const edge = innerHeight * 0.38
      parts.forEach((p, i) => {
        if (p.getBoundingClientRect().top <= edge) current = i
      })
      if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 5)
        current = parts.length - 1
      links.forEach((a, i) => {
        if (i === current) a.setAttribute('aria-current', 'location')
        else a.removeAttribute('aria-current')
      })
    }
    function schedule() {
      if (!request) request = requestAnimationFrame(update)
    }
    mq.add('(prefers-reduced-motion: no-preference)', () => {
      const narrow = window.matchMedia('(max-width: 760px)')
      receipts.forEach((receipt) => {
        // On narrow screens, each receipt enters as its part of the scene approaches.
        const entryAnchor = () => `top+=${narrow.matches ? receipt.offsetTop : 0}`
        gsap.fromTo(receipt, { '--receipt-enter': 1 }, {
          '--receipt-enter': 0,
          ease: 'power2.out',
          onUpdate: schedule,
          scrollTrigger: {
            trigger: fridge,
            start: () => `${entryAnchor()} 88%`,
            end: () => `${entryAnchor()} ${narrow.matches ? '35%' : '18%'}`,
            scrub: 0.35,
          },
        })
      })
      gsap.fromTo(receiptLayer, { '--receipt-exit': 0 }, {
        '--receipt-exit': 1,
        ease: 'power1.in',
        onUpdate: schedule,
        scrollTrigger: {
          trigger: '#shopping',
          start: () => narrow.matches ? 'top 42%' : 'top 85%',
          end: () => narrow.matches ? 'top 8%' : 'top 25%',
          scrub: 0.35,
        },
      })
    })
    window.addEventListener('scroll', schedule, { passive: true })
    const observer = new ResizeObserver(() => {
      ScrollTrigger.refresh()
      schedule()
    })
    observer.observe(filmTrack)
    observer.observe(rail)
    observer.observe(document.body)
    receipts.forEach((receipt) => observer.observe(receipt))
    update()
    return () => {
      window.removeEventListener('scroll', schedule)
      cancelAnimationFrame(request)
      observer.disconnect()
      header.style.removeProperty('--film-nav-offset')
      header.removeAttribute('data-over-receipt')
      document.documentElement.classList.remove('film-pinned')
      mq.revert()
    }
  }, [])
}

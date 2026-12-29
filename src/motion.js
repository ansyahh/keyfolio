import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { createModel } from './model'
gsap.registerPlugin(ScrollTrigger)
const clamp = gsap.utils.clamp(0, 1)
const smooth = (x, start, end) => {
  let t = clamp((x - start) / (end - start))
  return t * t * (3 - 2 * t)
}
export function choreograph(el, selectLayer, showFallback, keyboard, initialFinish) {
  const {
    geometry: { pose, separateEncoder },
  } = keyboard
  const isMouse = keyboard.kind === 'mouse'
  let disposed = false
  const $ = (s) => el.querySelector(s)
  const scene = $('.stage'),
    story = $('.story'),
    product = $(isMouse ? '.mouse-hero-photo' : '.floating'),
    canvas = $('.technical')
  const labels = [...el.querySelectorAll('.layer')],
    lines = [...el.querySelectorAll('.leaders path')],
    dots = [...el.querySelectorAll('.leaders circle')]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const lenis = new Lenis({
    smoothWheel: !reduced.matches,
    lerp: 0.113,
    autoRaf: false,
    anchors: false,
    allowNestedScroll: true,
  })
  const frame = (t) => lenis.raf(t * 1000)
  gsap.ticker.add(frame)
  lenis.on('scroll', ScrollTrigger.update)
  const loose = $('.loose'),
    title = $(isMouse ? '.mouse-heading' : 'h1'),
    info = $('.cover-meta'),
    header = $('header'),
    panel = $('.diagram'),
    back = $('.anatomy-nav')
  const space = $('.model-space'),
    lifts = labels.map(() => ({ z: 0 }))
  const compactLayout = matchMedia(
    '(max-width:980px),(max-aspect-ratio:1/1),(max-height:530px) and (orientation:landscape)',
  )
  let w = 0,
    h = 0,
    progress = 0,
    model = null,
    light = initialFinish,
    focus = -1,
    px = 0,
    py = 0,
    pending = 0,
    broken = false
  const arrival = { amount: 0 }
  const mouse = { x: 0, y: 0 },
    finishPose = { amount: pose[initialFinish] }
  let width,
    ph,
    center,
    compact,
    offset,
    spans,
    dx = 0
  const schedule = () => {
    if (!disposed && !pending) pending = requestAnimationFrame(draw)
  }
  const refresh = () => {
    if (isMouse && h && h !== scene.clientHeight && progress > 0 && progress < 1) {
      const next = progress * (story.offsetHeight - scene.clientHeight)
      lenis.resize()
      lenis.scrollTo(next, { immediate: true, force: true })
    }
    w = scene.clientWidth
    h = scene.clientHeight
    width = product.offsetWidth
    ph = space.clientHeight
    compact = compactLayout.matches
    center = space.offsetTop + ph / 2
    offset = product.offsetTop
    if (isMouse) {
      offset += product.offsetParent.offsetTop + product.offsetHeight / 2
      dx = w / 2 - product.offsetParent.offsetLeft - product.offsetLeft - width / 2
    }
    spans = labels.map((node) => node.offsetWidth)
    schedule()
  }
  const fallback = () => {
    broken = true
    model?.dispose()
    model = null
    showFallback()
    schedule()
  }
  canvas.addEventListener('webglcontextlost', fallback)
  const load = () => {
    if (model || broken) return
    try {
      model = createModel(canvas, schedule, keyboard)
    } catch (err) {
      fallback()
      console.info('Using layered diagram', err.message)
    }
    schedule()
  }
  const resize = new ResizeObserver(refresh)
  resize.observe(scene)
  resize.observe(space)
  const warm = isMouse
    ? null
    : setTimeout(() => {
        load()
        if (model && progress < 0.085 && w && ph)
          model.render({ w, h: ph, spin: 0, open: 0, light, px: 0, py: 0, spread: width, compact })
      }, 1250)
  function flatPoints() {
    const bounds = space.getBoundingClientRect()
    return labels.map((_, i) => {
      const anchor = $('[data-marker="' + i + '"]')?.getBoundingClientRect()
      return anchor
        ? [anchor.left + anchor.width / 2 - bounds.left, anchor.top + anchor.height / 2 - bounds.top]
        : [w / 2, ph / 2]
    })
  }
  function draw() {
    pending = 0
    if (!h || !w) return
    const small = w / h < 0.8
    const p = progress,
      gentle = reduced.matches
    // Align both views at the same pose and scale before tilting the camera.
    const turn = isMouse ? smooth(p, 0.105, 0.42) : smooth(p, 0.16, 0.48),
      open = smooth(p, isMouse ? 0.4 : 0.31, 0.81),
      fade = smooth(p, 0.154, 0.32),
      swap = smooth(p, 0.102, 0.16)
    const leave = smooth(p, 0, 0.132),
      move = smooth(p, 0, 0.102)
    if (isMouse && !model && !broken) load()
    const val = gentle ? 0 : 1
    title.style.transform = 'translateY(' + -leave * h * 0.135 * val + 'px)'
    title.style.opacity = 1 - leave
    if (loose) {
      loose.style.opacity = 1 - leave
      loose.style.transform =
        'translate(' +
        px * 12 * val +
        'px,' +
        py * 12 * val +
        'px) scale(' +
        (1 - leave * 0.4 * val) +
        ')'
    }
    info.style.opacity = 1 - leave
    info.style.transform = 'translateY(' + leave * 45 * val + 'px)'
    header.style.opacity = 1 - leave
    header.style.transform = 'translateY(' + -leave * 34 * val + 'px)'
    const active = p > 0.108
    for (const t of [header, info]) t.inert = active
    back.inert = p < 0.31
    const base = [246, 244, 238]
    scene.style.backgroundColor =
      'rgb(' + base.map((x, i) => Math.round(x + ([18, 18, 17][i] - x) * fade)).join(',') + ')'
    space.style.setProperty('--studio', fade)
    const a = move
    const angle = separateEncoder
      ? small
        ? -13 + 4 * finishPose.amount
        : -7 + 5 * finishPose.amount
      : small
        ? -14 + 5 * finishPose.amount
        : -4.7 + 6.3 * finishPose.amount
    const rotation = angle + (-4.2 - angle) * a
    const y = (center - offset) * a
    if (isMouse)
      product.style.transform =
        'translate(' +
        dx * a +
        'px,' +
        (y + py * 12 * (1 - a)) +
        'px) rotate(' +
        ((20 + px * 6) * (1 - a) + 8 * a) +
        'deg)'
    else
      product.style.transform =
        'translate(-50%,-50%) translateY(' +
        y +
        'px) perspective(1300px) rotateX(' +
        -py * 4 * (1 - a) +
        'deg) rotateY(' +
        px * 5 * (1 - a) +
        'deg) rotateZ(' +
        rotation +
        'deg)'
    const liveMouse = isMouse && model
    product.style.opacity = liveMouse ? 0 : 1 - smooth(swap, 0.55, 1)
    canvas.style.opacity = broken ? 0 : liveMouse ? 1 : swap
    if (liveMouse) {
      const q = 1 - move
      const entering = arrival.amount * q
      canvas.style.transform = q
        ? 'translate(' +
          -dx * q +
          'px,' +
          ((offset - center + py * 10) * q + entering * 34) +
          'px) rotate(' +
          entering * 7 +
          'deg) scale(' +
          (1 - entering * 0.08) +
          ')'
        : 'none'
      canvas.style.opacity = 1 - entering
      canvas.style.filter = q
        ? 'drop-shadow(0 ' +
          q * 3 +
          'px 2px #1f1e1c33) drop-shadow(0 ' +
          q * 1.9 +
          'vw ' +
          q * 1.26 +
          'vw #2d1c123d)'
        : 'none'
    }
    back.style.opacity = smooth(p, 0.24, 0.48)
    if (p > 0.02 && !model && !broken) load()
    const show = smooth(p, isMouse ? 0.56 : 0.51, 0.78)
    panel.style.opacity = show
    panel.inert = p < 0.65
    if (broken) {
      const fit = isMouse
        ? Math.min(w * (compact ? 0.4 : 0.27), ph * 0.29)
        : Math.min(w * (compact ? 0.83 : 0.56), ph * 0.78)
      space.style.setProperty(
        '--drawing-width',
        width * (isMouse ? 0.42 : 1) * (1 - turn) + fit * turn + 'px',
      )
      space.style.setProperty('--tilt', turn * 56 + 'deg')
      space.style.setProperty('--rotation', (isMouse ? 8 - turn * 114 : -4.2 + turn * 34.2) + 'deg')
      space.style.setProperty('--rise', open * ph * (isMouse ? 0.096 : 0.074) + 'px')
      scene.style.setProperty('--fallback', swap)
    }
    if (liveMouse || (p > 0.085 && (model || broken))) {
      const points = model
        ? model.render({
            w,
            h: ph,
            spin: turn,
            intro: 1 - move,
            open,
            light,
            px,
            py,
            spread: width,
            compact,
            lifts: lifts.map((v) => v.z),
          })
        : isMouse
          ? flatPoints()
          : labels.map((_, i) => [w * (i % 2 ? 0.72 : 0.28), ph * (i === 9 ? 0.395 : 0.16 + 0.085 * i)])
      if (!show) return
      labels.forEach((node, i) => {
        const left = i % 2 === 0,
          x = left ? w * 0.055 : w * 0.945
        const [ex, ey] = points[i]
        const ty =
          ph *
          (isMouse
            ? [0.182, 0.228, 0.397, 0.456, 0.56, 0.617, 0.716, 0.798]
            : [0.178, 0.31, 0.352, 0.463, 0.515, 0.62, 0.668, 0.78, 0.83, 0.155])[i]
        node.style.top = ty + 'px'
        const alpha = smooth(p, 0.52 + 0.021 * i, 0.668 + 0.021 * i)
        node.style.opacity = alpha
        const current = focus < 0 ? 0 : focus
        const overlap = compact ? current === i : focus === -1 || focus === i
        const start = x + (spans[i] + 14) * (left ? 1 : -1)
        const midX = ex + (left ? -1 : 1) * Math.min(56, Math.abs(start - ex) * 0.64)
        const edge = left ? w * 0.03 : w * 0.97
        const mobileLine = 'M' + w / 2 + ' ' + (ph - 5) + ' H' + edge + ' V' + ey + ' H' + ex
        lines[i].setAttribute(
          'd',
          compact ? mobileLine : 'M' + start + ' ' + ty + ' H' + midX + ' L' + ex + ' ' + ey,
        )
        lines[i].style.opacity = alpha * (overlap ? 0.7 : compact ? 0 : 0.25)
        dots[i].setAttribute('cx', ex)
        dots[i].setAttribute('cy', ey)
        dots[i].style.opacity = compact && !overlap ? 0 : alpha
      })
    }
  }
  function cursor(e) {
    if (e.pointerType !== 'mouse' || reduced.matches || progress >= 1) return
    gsap.to(mouse, {
      x: (e.clientX / w - 0.5) * 2,
      y: (e.clientY / h - 0.5) * 2,
      ease: 'power2.out',
      duration: 0.65,
      overwrite: true,
      onUpdate() {
        px = mouse.x
        py = mouse.y
        schedule()
      },
    })
  }
  scene.addEventListener('pointermove', cursor)
  function pick(event) {
    if (progress < 0.68 || !model || event.target.closest('a,button')) return
    const bounds = canvas.getBoundingClientRect()
    const i = model.pick(
      (event.clientX - bounds.left) / bounds.width,
      (event.clientY - bounds.top) / bounds.height,
    )
    if (i >= 0) selectLayer(focus === i ? -1 : i)
  }
  scene.addEventListener('click', pick)
  const controller = ScrollTrigger.create({
    trigger: story,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (st) => {
      progress = st.progress
      schedule()
    },
    onRefresh: (st) => {
      progress = st.progress
      refresh()
    },
  })
  function go(hash, instant = false) {
    const dest =
      hash === '#design'
        ? controller.start + 0.862 * (controller.end - controller.start)
        : hash === '#top'
          ? 0
          : $(hash)
    if (dest === null) return
    lenis.scrollTo(dest, {
      immediate: instant || reduced.matches,
      duration: hash === '#design' ? 1.85 : 1.05,
      easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      force: true,
    })
  }
  function anchor(e) {
    const link = e.target.closest('a[data-section]')
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || location.hash !== link.hash) return
    e.preventDefault()
    go('#' + link.dataset.section)
  }
  el.addEventListener('click', anchor)
  let relayout
  const sections = new ResizeObserver(() => {
    clearTimeout(relayout)
    relayout = setTimeout(() => ScrollTrigger.refresh(), 110)
  })
  sections.observe($('.specs'))
  sections.observe($(isMouse ? '.mouse-test' : '.sound'))
  const effects = gsap.matchMedia()
  effects.add('(prefers-reduced-motion: no-preference)', () => {
    const enter = (selector, props) =>
      gsap.from(selector, {
        ...props,
        ease: 'none',
        scrollTrigger: { trigger: selector, start: 'top 98%', end: 'top 67%', scrub: true },
      })
    enter(isMouse ? '.test-copy' : '.sound-copy', { y: 38, opacity: 0.1 })
    enter(isMouse ? '.mouse-pad' : '.sound-board', { y: 48, rotation: -3, scale: 0.95, opacity: 0.1 })
    enter('.studio', { y: 32, scale: 0.92 })
    gsap.from('.signature path', {
      y: 40,
      stagger: 0.065,
      ease: 'power2.out',
      scrollTrigger: { trigger: 'footer', start: 'top 98%', end: 'bottom bottom', scrub: true },
    })
  })
  const entry = gsap.context(() => {
    if (!reduced.matches && !scrollY && location.hash.split('/').length <= 3) {
      gsap.from(isMouse ? '.mouse-heading h1' : '.letter', {
        yPercent: 95,
        opacity: 0,
        ease: 'power4.out',
        duration: 1.05,
        stagger: 0.037,
      })
      if (!isMouse) gsap.from('.version', { scale: 0.8, opacity: 0, duration: 0.45, delay: 0.65 })
      if (isMouse)
        gsap.from(arrival, { amount: 1, duration: 1.08, ease: 'power3.out', onUpdate: schedule })
      else
        gsap.from('.reveal-product', {
          y: 60,
          scale: 0.89,
          rotation: 7,
          opacity: 0,
          duration: 1.35,
          ease: 'power3.out',
          delay: 0.15,
        })
      gsap.from('.cover-meta>*', { opacity: 0, y: 12, duration: 0.65, delay: 0.65, stagger: 0.08 })
    }
  }, el)
  back.inert = true
  refresh()
  document.fonts.ready.then(() => {
    if (!disposed) ScrollTrigger.refresh()
  })
  let initial = true
  return {
    navigate(section) {
      const target = ['design', isMouse ? 'buttons' : 'switches', 'specs'].includes(section)
        ? section
        : 'top'
      if (initial && target !== 'top') {
        document.fonts.ready.then(() => {
          if (!disposed && location.hash.endsWith('/' + target)) go('#' + target, true)
        })
      } else go('#' + target, initial)
      initial = false
    },
    update(c, f) {
      if (c !== light)
        gsap.to(finishPose, {
          amount: pose[c],
          overwrite: true,
          duration: reduced.matches ? 0 : 0.58,
          ease: 'power2.inOut',
          onUpdate: schedule,
        })
      if (focus !== f)
        lifts.forEach((obj, i) =>
          gsap.to(obj, {
            z: i === f ? 0.31 : 0,
            duration: reduced.matches ? 0 : 0.4,
            ease: 'power2.out',
            overwrite: true,
            onUpdate: schedule,
          }),
        )
      light = c
      focus = f
      schedule()
    },
    destroy() {
      disposed = true
      cancelAnimationFrame(pending)
      entry.revert()
      gsap.killTweensOf([mouse, arrival, finishPose, ...lifts])
      model?.dispose()
      clearTimeout(warm)
      clearTimeout(relayout)
      sections.disconnect()
      effects.revert()
      controller.kill()
      resize.disconnect()
      gsap.ticker.remove(frame)
      lenis.destroy()
      canvas.removeEventListener('webglcontextlost', fallback)
      scene.removeEventListener('click', pick)
      scene.removeEventListener('pointermove', cursor)
      el.removeEventListener('click', anchor)
    },
  }
}

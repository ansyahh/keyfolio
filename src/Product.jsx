import { FlatMouse, MouseHero, MouseTest } from './Mouse'
import React, { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { choreograph } from './motion'
import { FlatAssembly } from './FlatAssembly'
import { SwitchDetail } from './SwitchDetail'
import { productUrl } from './catalog'

const Context = createContext(null)

export function Brand({ product }) {
  const { Logo, name } = product.maker
  return (
    <>
      {Logo ? <Logo /> : name}
      {product.edition === 'Dan Da Dan' && <span className="collab" aria-hidden="true" />}
    </>
  )
}

export function Photo({ variant }) {
  const {
    image,
    bounds: [x, y, w, h, size],
  } = variant
  return (
    <img
      src={image}
      alt=""
      draggable="false"
      style={{
        width: (size / w) * 100 + '%',
        height: (size / h) * 100 + '%',
        left: (-x / w) * 100 + '%',
        top: (-y / h) * 100 + '%',
      }}
    />
  )
}

function KeyboardPhoto({ finish }) {
  const { data } = useContext(Context)
  return <Photo variant={data.finishes[finish]} />
}

function SectionLink({ to, ...props }) {
  const product = useContext(Context)
  function scrollAgain(event) {
    if (!product.geometry && event.currentTarget.hash === location.hash) {
      document.getElementById(to)?.scrollIntoView()
    }
  }
  return (
    <a
      {...props}
      onClick={scrollAgain}
      data-section={to}
      href={productUrl(product, to === 'top' ? '' : to)}
    />
  )
}

function FloatingKeys({ finish }) {
  const { geometry } = useContext(Context)
  const {
    data: { finishes },
  } = useContext(Context)
  const {
    image,
    bounds: [x, y, w, h, size],
  } = finishes[finish]
  // Crop individual caps from the same photo so that legends match the finish.
  const [refX, refY, refWidth, refHeight] = finishes[0].bounds
  const caps = geometry.floatingCaps ?? [
    [79, 347, 49],
    [416, 347, 49],
    [836, 580, 48],
    [782, 633, 48],
  ]
  return (
    <div className="loose" aria-hidden="true">
      {caps.map(([left, top, side], i) => {
        const length = (side * w) / refWidth
        const startX = x + ((left - refX) * w) / refWidth,
          startY = y + ((top - refY) * h) / refHeight
        return (
          <span
            key={i}
            style={{
              backgroundImage: 'url(' + image + ')',
              backgroundSize: (size / length) * 100 + '%',
              backgroundPosition:
                (startX / (size - length)) * 100 + '% ' + (startY / (size - length)) * 100 + '%',
            }}
          />
        )
      })}
    </div>
  )
}

function Navigation({ back }) {
  const product = useContext(Context)
  const [show, setShow] = useState(false),
    toggle = useRef()
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === 'Escape' && show) {
          setShow(false)
          toggle.current.focus()
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setShow(false)
      }}
      onClick={(e) => {
        if (e.target.closest('a')) setShow(false)
      }}
    >
      <div className="brand-links">
        <a href={back} className="to-catalog" aria-label="Back to collection" title="Back to collection">
          <Arrow angle={180} />
        </a>
        <SectionLink to="top" className="logo" aria-label={product.maker.name + ' home'}>
          <Brand product={product} />
        </SectionLink>
      </div>
      {!product.geometry && product.kind !== 'mouse' && (
        <SectionLink to="specs" className="plain-specs">
          Specs
        </SectionLink>
      )}
      {(product.geometry || product.kind === 'mouse') && (
        <>
          <button
            className="menu"
            ref={toggle}
            aria-expanded={show}
            aria-controls="sections"
            onClick={() => setShow(!show)}
          >
            {show ? 'Close' : 'Menu'}
            <span aria-hidden="true" />
          </button>
          <nav id="sections" aria-label="Explore" className={show ? 'opened' : ''}>
            <SectionLink to="design">Design</SectionLink>
            {product.kind === 'mouse' ? (
              <SectionLink to="buttons">Button test</SectionLink>
            ) : (
              <SectionLink to="switches">Sound test</SectionLink>
            )}
            <SectionLink to="specs">Specs</SectionLink>
          </nav>
        </>
      )}
      <Buy short />
    </header>
  )
}
export function Arrow({ angle = 0, size = 19 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{ transform: 'rotate(' + angle + 'deg)' }}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
    >
      <path d="M2 12h19m-8-8 8 8-8 8" />
    </svg>
  )
}
function Buy({ short = false }) {
  const {
    data: { shop },
  } = useContext(Context)
  if (!shop) return null
  return (
    <a className="buy" href={shop} target="_blank" rel="noopener noreferrer">
      {short ? 'Shop now' : 'Shop on Shopee'}
      <Arrow angle={-45} />
    </a>
  )
}
export function Swatches({ product, finish, setFinish, compact = false }) {
  const { finishes } = product.data
  if (finishes.length === 1) {
    const { name, accent, trim } = finishes[0]
    return (
      <div className="finish single-finish" title={name}>
        <i style={{ '--swatch': accent, '--trim': trim ?? accent }} />
        <span>{name}</span>
      </div>
    )
  }
  return (
    <div className="finish" role="group" aria-label={product.name + ' finish'}>
      {!compact && <span aria-live="polite">{finishes[finish].name}</span>}
      {finishes.map(({ name, accent, trim }, i) => (
        <button
          key={name}
          aria-label={name}
          aria-pressed={finish === i}
          title={name}
          onClick={() => setFinish(i)}
          style={{ '--swatch': accent, '--trim': trim || accent }}
        >
          <i />
        </button>
      ))}
    </div>
  )
}

function Finish(props) {
  return <Swatches product={useContext(Context)} {...props} />
}

function Cover({ finish, setFinish, focus, setFocus, flat, back }) {
  const product = useContext(Context)
  const {
    name,
    fullName,
    data: { finishes, layers },
  } = product
  const active = focus < 0 ? 0 : focus
  const suffix = product.suffix || ''
  const title = name.slice(0, name.length - suffix.length)
  return (
    <section className="story" id="top" aria-label={fullName + ' overview and assembly'}>
      <div className={product.kind === 'mouse' ? 'stage mouse-stage' : 'stage'}>
        <Navigation back={back} />
        {product.kind === 'mouse' ? (
          <MouseHero
            product={product}
            finish={finish}
            swatches={<Finish {...{ finish, setFinish }} />}
            explore={
              <SectionLink className="explore" to="design">
                Scroll to explore <Arrow angle={90} />
              </SectionLink>
            }
          />
        ) : (
          <>
            <h1 aria-label={name}>
              <span aria-hidden="true" className="name">
                {[...title].map((v, i) => (
                  <span key={i} className="letter">
                    {v}
                  </span>
                ))}
                {!product.superscript && <em className="version">{suffix}</em>}
              </span>
              {product.superscript && <sup className="version">{suffix}</sup>}
            </h1>
            {product.geometry?.separateEncoder && <FloatingKeys finish={finish} />}
            <div className="floating">
              <div
                className="reveal-product"
                role="img"
                aria-label={fullName + ' in ' + finishes[finish].name}
              >
                {finishes.map(({ name }, i) => (
                  <div key={name} className={finish === i ? 'chosen' : ''}>
                    <KeyboardPhoto finish={i} />
                  </div>
                ))}
              </div>
            </div>
            <div className="cover-meta">
              <div className="caption">
                {product.connection} mechanical keyboard
                <small>
                  {product.layout} <b>/</b> {product.keyCount} keys
                  {product.geometry?.separateEncoder ? ' + knob' : ''}
                </small>
              </div>
              <SectionLink className="explore" to={product.geometry ? 'design' : 'specs'}>
                Scroll to explore <Arrow angle={90} />
              </SectionLink>
              <Finish {...{ finish, setFinish }} />
            </div>
          </>
        )}
        {product.geometry && (
          <>
            <div className="anatomy-nav">
              <SectionLink to="top" className="logo" aria-label="Back to top">
                <Brand product={product} />
              </SectionLink>
              <span>
                {fullName} &nbsp; / &nbsp;{' '}
                {product.kind === 'mouse' ? 'Illustrated anatomy' : 'Construction'}
              </span>
              {product.kind === 'mouse' && <Finish compact {...{ finish, setFinish }} />}
              <SectionLink to={product.kind === 'mouse' ? 'buttons' : 'switches'}>
                {product.kind === 'mouse' ? 'Button test' : 'Sound test'} <Arrow angle={90} />
              </SectionLink>
            </div>
            <div className="model-space" id="design">
              <canvas className="technical" aria-hidden="true" />
              {flat &&
                (product.kind === 'mouse' ? (
                  <FlatMouse {...{ finish, focus }} />
                ) : (
                  <FlatAssembly {...{ finish, focus, product }} />
                ))}
              <div className="diagram">
                <svg className="leaders" aria-hidden="true">
                  {layers.map(([name], i) => (
                    <g key={name} className={focus === i ? 'selected' : ''}>
                      <path />
                      <circle r="3" />
                    </g>
                  ))}
                </svg>
                {layers.map(([n], i) => (
                  <button
                    key={n}
                    aria-pressed={focus === i}
                    className={'layer ' + (i % 2 ? 'right' : 'left')}
                    onClick={() => setFocus(focus === i ? -1 : i)}
                  >
                    {n}
                  </button>
                ))}
                <div className="description" aria-live="polite">
                  <div className="step">
                    <button
                      aria-label="Previous layer"
                      onClick={() => setFocus((active + layers.length - 1) % layers.length)}
                    >
                      <Arrow angle={180} />
                    </button>
                    <span>{layers[active][0]}</span>
                    <button
                      aria-label="Next layer"
                      onClick={() => setFocus((active + 1) % layers.length)}
                    >
                      <Arrow />
                    </button>
                  </div>
                  <p key={focus}>
                    {focus === -1 ? (
                      <>
                        <span className="desktop">Select a layer to inspect it.</span>
                        <span className="phone">{layers[0][1]}</span>
                      </>
                    ) : (
                      layers[focus][1]
                    )}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

function Sound({ finish }) {
  const {
    name,
    maker: { name: productBrand },
    data: { keys, switches, finishes, keyBounds },
  } = useContext(Context)
  const [originX, originY, boardWidth, boardHeight] = keyBounds ?? finishes[0].bounds
  const [type, setType] = useState(0),
    [playing, setPlaying] = useState(false)
  const audio = useRef({}),
    section = useRef(),
    timers = useRef([]),
    pad = useRef(),
    wave = useRef()
  const detail = useRef(),
    held = useRef(),
    [muted, setMuted] = useState(false)
  const nKey = keys.findIndex((k) => k.label === 'N')
  const prepare = () => {
    const a = audio.current
    if (a.failed) return
    const fail = () => {
      a.failed = true
      setMuted(true)
    }
    try {
      if (!a.ctx) {
        const ctx = (a.ctx = new AudioContext())
        a.monitor = ctx.createAnalyser()
        a.monitor.fftSize = 512
        a.monitor.connect(ctx.destination)
        a.buffers = switches.map(({ sound }) =>
          ctx
            .decodeAudioData(Uint8Array.from(atob(sound.split(',')[1]), (c) => c.charCodeAt(0)).buffer)
            .catch(fail),
        )
      }
      if (a.ctx.state !== 'running') a.ctx.resume().catch(fail)
      return a
    } catch {
      fail()
    }
  }
  function release(index) {
    if (!held.current || (index != null && index !== held.current.index)) return
    clearTimeout(held.current.timer)
    held.current.btn.classList.remove('pressed')
    held.current = null
    detail.current?.release()
  }
  const stop = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setPlaying(false)
    release()
  }
  function tap(index, t = type, hold = false) {
    const btn = pad.current?.children[index]
    if (!btn) return
    release()
    btn.classList.add('pressed')
    detail.current.press(keys[index].label)
    held.current = { index, btn, timer: hold ? null : setTimeout(() => release(index), 88) }
    const output = prepare()
    if (!output) return
    const { ctx, buffers, monitor } = output
    buffers[t].then((buffer) => {
      if (!section.current || !buffer) return
      const src = ctx.createBufferSource(),
        gain = ctx.createGain()
      src.buffer = buffer
      src.playbackRate.value =
        switches[t].pitch * (0.96 + 0.07 * Math.random() - (keys[index].w > 90 ? 0.1 : 0))
      gain.gain.value = switches[t].volume
      src.connect(gain).connect(monitor)
      src.start()
      const el = wave.current
      const samples = new Uint8Array(monitor.frequencyBinCount)
      if (!el) return
      cancelAnimationFrame(audio.current.raf)
      const start = performance.now()
      function trace() {
        const g = el.getContext('2d')
        monitor.getByteTimeDomainData(samples)
        g.clearRect(0, 0, el.width, el.height)
        g.strokeStyle = '#e7b59e'
        g.lineWidth = 2
        g.beginPath()
        samples.forEach((v, i) =>
          g.lineTo(
            (i * el.width) / (samples.length - 1),
            el.height / 2 + Math.max(-44, Math.min(44, (v - 128) * 3)),
          ),
        )
        g.stroke()
        if (performance.now() - start < 410) audio.current.raf = requestAnimationFrame(trace)
        else g.clearRect(0, 0, el.width, el.height)
      }
      trace()
    })
  }
  function preview() {
    if (playing) {
      stop()
      return
    }
    prepare()
    setPlaying(true)
    const phrase = (name + '  ' + productBrand).toUpperCase().replace(/[^A-Z0-9 ]/g, '')
    let ms = 0
    for (const ch of phrase) {
      const i = keys.findIndex((k) => k.label === (ch === ' ' ? 'Space' : ch))
      timers.current.push(setTimeout(() => tap(i), ms))
      ms += ch === ' ' ? 270 : 105 + Math.random() * 100
    }
    timers.current.push(setTimeout(stop, ms + 190))
  }
  useEffect(() => {
    function onKey(e) {
      if (
        e.defaultPrevented ||
        e.repeat ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.target.closest?.('input,textarea,[contenteditable]')
      )
        return
      const r = pad.current.parentElement.getBoundingClientRect()
      if (
        r.top + r.height * 0.5 < 0 ||
        r.bottom - r.height * 0.5 > innerHeight ||
        !e.key.match(/^[a-z0-9]$/i)
      )
        return
      const pos = keys.findIndex((n) => n.label === e.key.toUpperCase())
      if (pos >= 0) {
        stop()
        tap(pos, type, true)
      }
    }
    function keyUp(e) {
      release(keys.findIndex((n) => n.label === e.key.toUpperCase()))
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('keyup', keyUp)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('keyup', keyUp)
    }
  }, [type])
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop()
    })
    io.observe(section.current)
    window.addEventListener('blur', stop)
    return () => {
      stop()
      io.disconnect()
      window.removeEventListener('blur', stop)
      cancelAnimationFrame(audio.current.raf)
      audio.current.ctx?.close()
    }
  }, [])
  return (
    <section className="sound" id="switches" ref={section}>
      <div className="sound-copy">
        <h2>Sound test</h2>
        <div className="switches" role="group" aria-label="Switch profile">
          {switches.length === 1 ? (
            <span className="single-switch">{switches[0].name}</span>
          ) : (
            switches.map(({ name }, i) => (
              <button
                key={name}
                aria-pressed={type === i}
                onClick={() => {
                  stop()
                  setType(i)
                  tap(nKey, i)
                }}
              >
                {name}
              </button>
            ))
          )}
        </div>
        <div className="switch-detail">
          <SwitchDetail
            api={detail}
            type={type}
            onStrike={(hold) => {
              stop()
              tap(nKey, type, hold)
            }}
            onRelease={() => release(nKey)}
          />
          <div>
            <p className="switch-text" key={type}>
              {switches[type].copy}
            </p>
            <small>Hold the switch to see it travel.</small>
          </div>
        </div>
        <div className="listen">
          <button onClick={preview} aria-pressed={playing}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              {playing ? <path d="M2 2h12v12H2z" /> : <path d="M3 1l12 7-12 7z" />}
            </svg>
            {playing ? 'Stop demo' : 'Play demo'}
          </button>
          <canvas width="348" height="96" ref={wave} aria-hidden="true" />
        </div>
        <small role="status">
          {muted
            ? 'Audio unavailable in this browser.'
            : 'Illustrative audio. Recorded on other keyboards.'}
        </small>
      </div>
      <div className="sound-board">
        <div className="keyboard">
          <KeyboardPhoto finish={finish} />
          <div className="pads" role="group" aria-label="Playable keys" ref={pad}>
            {keys.map(({ x, y, w, h, label }, i) => (
              <button
                key={i}
                aria-label={'Play ' + label}
                tabIndex={-1}
                onPointerDown={(e) => {
                  if (e.button !== 0) return
                  e.currentTarget.setPointerCapture(e.pointerId)
                  stop()
                  tap(i, type, true)
                }}
                onLostPointerCapture={() => release(i)}
                onClick={(e) => {
                  if (e.detail === 0) {
                    stop()
                    tap(i)
                  }
                }}
                style={{
                  left: ((x - originX) * 100) / boardWidth + '%',
                  top: ((y - originY) * 100) / boardHeight + '%',
                  width: (w * 100) / boardWidth + '%',
                  height: (h * 100) / boardHeight + '%',
                }}
              />
            ))}
          </div>
        </div>
        <p>
          Tap the keys above<span className="desktop"> or type on your keyboard</span>.
        </p>
      </div>
    </section>
  )
}

function Angles({ finish }) {
  const {
    kind,
    data: { pictures, finishes, views: labels },
  } = useContext(Context)
  const [view, setView] = useState(0)
  const views = labels ?? ['Top', 'Side', 'Front', 'Base', 'Profile'],
    start = useRef()
  function next(i) {
    setView((v) => (v + views.length + i) % views.length)
  }
  return (
    <div className="gallery angles">
      <div className="gallery-top">
        <span>{views[view]} view</span>
        <span>0{view + 1} / 05</span>
      </div>
      <div
        className="studio"
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          let dx = e.changedTouches[0].clientX - start.current
          if (Math.abs(dx) > 50) next(dx > 0 ? -1 : 1)
        }}
      >
        <button aria-label="Previous photo" onClick={() => next(-1)}>
          <Arrow angle={180} size={26} />
        </button>
        <img
          draggable="false"
          key={view + '-' + finish}
          alt={finishes[finish].name + ' ' + kind + ', ' + views[view] + ' view'}
          className={'shot a' + view}
          src={pictures[finish][view]}
        />
        <button aria-label="Next photo" onClick={() => next(1)}>
          <Arrow size={26} />
        </button>
      </div>
      <div className="thumbs">
        {pictures[finish].map((src, i) => (
          <button
            key={i}
            aria-label={views[i] + ' view'}
            aria-pressed={i === view}
            onClick={() => setView(i)}
          >
            <img src={src} alt="" className={'a' + i} />
          </button>
        ))}
      </div>
    </div>
  )
}

function Specs({ finish, setFinish }) {
  const product = useContext(Context)
  const {
    data: { finishes, pictures, specs },
  } = product
  const [open, setOpen] = useState(0)
  const start = useRef()
  function next(step) {
    setFinish((i) => (i + finishes.length + step) % finishes.length)
  }
  return (
    <section id="specs" className="specs">
      {pictures ? (
        <Angles finish={finish} />
      ) : (
        <div className="gallery">
          <div className="gallery-top">
            <span aria-live="polite">{finishes[finish].name}</span>
            <span>
              0{finish + 1} / 0{finishes.length}
            </span>
          </div>
          <div
            className="studio"
            onTouchStart={(e) => (start.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              let dx = e.changedTouches[0].clientX - start.current
              if (Math.abs(dx) > 50) next(dx > 0 ? -1 : 1)
            }}
          >
            <button aria-label="Previous edition" onClick={() => next(-1)}>
              <Arrow angle={180} size={26} />
            </button>
            <div
              className="angle"
              key={finish}
              role="img"
              aria-label={finishes[finish].name + ' keyboard'}
            >
              <KeyboardPhoto finish={finish} />
            </div>
            <button aria-label="Next edition" onClick={() => next(1)}>
              <Arrow size={26} />
            </button>
          </div>
          <div className="thumbs">
            {finishes.map(({ name }, i) => (
              <button
                key={name}
                aria-label={name}
                aria-pressed={i === finish}
                onClick={() => setFinish(i)}
              >
                <span>
                  <KeyboardPhoto finish={i} />
                </span>
                {name}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="spec-copy">
        <div className="spec-actions">
          {pictures ? (
            <>
              <span>{product.name}</span>
              <Finish {...{ finish, setFinish }} />
            </>
          ) : (
            [product.maker.name, product.edition].filter(Boolean).join(' × ')
          )}
        </div>
        <h2>Specifications</h2>
        {specs.map(([title, rows], i) => (
          <div className="spec" key={i}>
            <button
              aria-expanded={open === i}
              aria-controls={'spec-' + i}
              onClick={() => setOpen(i === open ? -1 : i)}
            >
              {title}
              <span aria-hidden="true">{open === i ? '−' : '+'}</span>
            </button>
            <div id={'spec-' + i} className="expand" aria-hidden={open !== i}>
              <dl>
                {rows.map(([n, v]) => (
                  <div key={n}>
                    <dt>{n}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        ))}
        <Buy />
      </div>
    </section>
  )
}

export function Product({ product, finish, setFinish, back, section }) {
  const [focus, setFocus] = useState(-1)
  const [flat, setFlat] = useState(false),
    el = useRef(),
    motion = useRef()
  const {
    data,
    maker: { Logo },
  } = product
  const bounds = data.finishes[finish].bounds
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    if (!product.geometry) return
    motion.current = choreograph(el.current, setFocus, () => setFlat(true), product, finish)
    return () => motion.current.destroy()
  }, [product])
  useLayoutEffect(() => {
    motion.current?.update(finish, focus)
  }, [finish, focus])
  useLayoutEffect(() => {
    if (motion.current) motion.current.navigate(section)
    else
      el.current
        .querySelector(
          section === 'specs'
            ? '#specs'
            : section === 'buttons' && product.kind === 'mouse'
              ? '#buttons'
              : '#top',
        )
        .scrollIntoView()
  }, [section])
  return (
    <Context.Provider value={product}>
      <div
        ref={el}
        className={
          'detail ' +
          product.slug +
          (product.kind === 'mouse' ? ' mouse-detail' : product.geometry ? '' : ' simple')
        }
        style={{
          '--aspect': bounds[2] / bounds[3],
          '--red': product.titleColor ?? data.finishes[finish].titleColor ?? data.finishes[finish].accent,
        }}
      >
        <main>
          <Cover {...{ finish, setFinish, focus, setFocus, flat, back }} />
          {product.kind === 'mouse' ? (
            <MouseTest variant={data.finishes[finish]} />
          ) : (
            product.geometry && <Sound finish={finish} />
          )}
          <Specs {...{ finish, setFinish }} />
        </main>
        <footer>
          <SectionLink to="top" aria-label="Back to top" className="signature">
            {Logo ? <Logo /> : product.maker.name}
          </SectionLink>
          <div className="credits">
            <a href={back}>
              <Arrow angle={180} /> Collection
            </a>
            <span>Independent design study by Ardiansyah</span>
            <SectionLink to="top">
              Back to top <Arrow angle={-90} />
            </SectionLink>
          </div>
        </footer>
      </div>
    </Context.Provider>
  )
}

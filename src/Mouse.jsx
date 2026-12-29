import React, { useState, useEffect, useRef } from 'react'

export function MouseImage({ variant }) {
  return (
    <div className="mouse-image" key={variant.name}>
      <img
        className={variant.photoClass}
        draggable="false"
        src={variant.image}
        alt={variant.name + ' mouse, top view'}
      />
    </div>
  )
}

export function MouseHero({ product, finish, swatches, explore }) {
  const variant = product.data.finishes[finish]
  return (
    <>
      <div className="mouse-intro">
        <div className="mouse-heading">
          <h1>
            {product.title}
            <em>{product.suffix}</em>
          </h1>
          <p>
            {product.weight} g <b /> PixArt PAW3311 <b /> 12,000 DPI
          </p>
        </div>
        <div className="mouse-hero-photo">
          <MouseImage variant={variant} />
        </div>
      </div>
      <div className="cover-meta">
        <div className="caption">
          Wireless gaming mouse<small>{product.dock ? 'Charging dock included' : 'USB-C charging'}</small>
        </div>
        {explore}
        {swatches}
      </div>
    </>
  )
}

const inputs = ['Left click', 'Scroll up', 'Wheel click', 'Scroll down', 'Right click']
export function MouseTest({ variant }) {
  const [counts, setCounts] = useState([0, 0, 0, 0, 0])
  const [active, setActive] = useState(-1)
  const timer = useRef(),
    pad = useRef()
  function hit(i) {
    if (i == null) return
    setCounts((c) => c.map((v, j) => (j === i ? v + 1 : v)))
    setActive(i)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setActive(-1), 320)
  }
  useEffect(() => {
    const target = pad.current
    function wheel(e) {
      if (!e.deltaY || e.ctrlKey || !target.matches(':focus-within')) return
      e.preventDefault()
      e.stopPropagation()
      hit(e.deltaY < 0 ? 1 : 3)
    }
    target.addEventListener('wheel', wheel, { passive: false })
    return () => {
      target.removeEventListener('wheel', wheel)
      clearTimeout(timer.current)
    }
  }, [])
  return (
    <section className="mouse-test" id="buttons">
      <div className="test-copy">
        <h2>Button test</h2>
        <p>
          Click the mouse image to test your buttons and wheel. Move off the image to scroll the page. On
          a touchscreen, tap the controls below.
        </p>
        <div className="test-stats">
          {inputs.map((label, i) => (
            <button key={label} className={active === i ? 'lit' : ''} onClick={() => hit(i)}>
              {label}
              <span>{counts[i]}</span>
            </button>
          ))}
        </div>
        <button
          className="reset-test"
          onClick={() => {
            setCounts([0, 0, 0, 0, 0])
            setActive(-1)
          }}
        >
          Reset counts
        </button>
      </div>
      <div
        className="mouse-pad"
        ref={pad}
        tabIndex={0}
        role="group"
        aria-label="Mouse input tester"
        onContextMenu={(e) => e.preventDefault()}
        onAuxClick={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse') {
            e.preventDefault()
            e.currentTarget.focus({ preventScroll: true })
            hit([0, 2, 4][e.button])
          } else {
            const r = e.currentTarget.getBoundingClientRect()
            const x = (e.clientX - r.left) / r.width
            hit(x < 0.45 ? 0 : x > 0.55 ? 4 : 2)
          }
        }}
        onKeyDown={(e) => {
          const k = { Enter: 0, ' ': 0, ArrowDown: 3, ArrowUp: 1, ArrowLeft: 0, ArrowRight: 4 }[e.key]
          if (k != null) {
            e.preventDefault()
            hit(k)
          }
        }}
        onPointerLeave={(e) => {
          e.currentTarget.blur()
        }}
      >
        <MouseImage variant={variant} />
        {[0, 2, 4].map((i, n) => (
          <i
            key={i}
            aria-hidden="true"
            className={active === i || (n === 1 && [1, 3].includes(active)) ? 'lit' : ''}
            style={{ left: 37 + n * 13 + '%' }}
          />
        ))}
        <output>{active < 0 ? 'Ready' : inputs[active]}</output>
      </div>
    </section>
  )
}

export function FlatMouse({ finish, focus }) {
  const markers = [
    [24, 41],
    [60, 149],
    [50, 48],
    [54, 132],
    [28, 44],
    [70, 123],
    [50, 100],
    [62, 150],
  ]
  const plastic = finish ? '#edebe6' : '#444448'
  const layers = [
    <path fill={plastic} d="M6 91V41Q6 2 44 2H49V91ZM51 2H56Q94 2 94 41V91H51Z" />,
    <path fill={plastic} d="M6 95H94Q115 196 50 198Q-15 196 6 95Z" />,
    <g>
      <rect x="40" y="27" width="20" height="43" rx="9" fill="#29292a" />
      <path strokeWidth="4" d="M25 48H75" />
    </g>,
    <g>
      <rect x="24" y="110" width="52" height="54" rx="4" fill="#bbc0c4" />
      <path stroke="#eda340" strokeWidth="6" d="M25 115H75" />
    </g>,
    <g fill="#2e78be">
      <rect x="18" y="25" width="17" height="41" rx="2" />
      <rect x="65" y="25" width="17" height="41" rx="2" />
    </g>,
    <g>
      <path fill="#206659" d="M12 30H88V143L67 161H33L12 143Z" />
      <rect x="41" y="74" width="18" height="20" fill="#232423" />
      <path fill="none" stroke="#cdb481" d="M22 38V80L39 88M77 38V80L60 88M49 94V137" />
    </g>,
    <g>
      <rect x="37" y="88" width="26" height="24" rx="3" fill="#202125" />
      <circle cx="50" cy="100" r="7" fill="#6298ae" />
    </g>,
    <rect x="3" y="3" width="94" height="194" rx="43" fill={plastic} />,
  ]
  return (
    <div className="flat" aria-hidden="true">
      {layers
        .map((part, i) => (
          <div key={i} style={{ '--z': 3.5 - i + (focus === i ? 0.35 : 0) }}>
            <svg viewBox="0 0 100 200" stroke={focus === i ? 'white' : '#92928d'}>
              {part}
              <circle opacity="0" data-marker={i} cx={markers[i][0]} cy={markers[i][1]} r="1" />
            </svg>
          </div>
        ))
        .reverse()}
    </div>
  )
}

import React, { useImperativeHandle, useRef } from 'react'

// A sectional drawing. Stem travel and spring compression share the same seat.
export function SwitchDetail({ api, type, onStrike, onRelease }) {
  const button = useRef(),
    legend = useRef()
  useImperativeHandle(
    api,
    () => ({
      press(label) {
        legend.current.textContent = label
        legend.current.setAttribute('font-size', label.length > 4 ? 13 : label.length > 1 ? 16 : 22)
        button.current.setAttribute('data-down', '')
      },
      release() {
        button.current.removeAttribute('data-down')
      },
    }),
    [],
  )
  return (
    <button
      ref={button}
      className={'cutaway profile-' + type}
      aria-label="Press and hold the switch"
      onPointerDown={(e) => {
        if (e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        onStrike(true)
      }}
      onLostPointerCapture={onRelease}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          if (!e.repeat) onStrike(true)
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          onRelease()
        }
      }}
      onBlur={onRelease}
      onClick={(e) => {
        if (e.detail === 0) onStrike(false)
      }}
    >
      <svg viewBox="0 0 180 176" aria-hidden="true" fill="none" strokeLinejoin="round">
        <defs>
          <linearGradient id="ceramic" x2=".9" y2=".25">
            <stop stopColor="#fffdf4" />
            <stop offset=".12" stopColor="#ddd8cd" />
            <stop offset=".87" stopColor="#c4bfb5" />
            <stop offset="1" stopColor="#938e85" />
          </linearGradient>
          <linearGradient id="brass">
            <stop stopColor="#b37448" />
            <stop offset=".36" stopColor="#ffdb9a" />
            <stop offset="1" stopColor="#a46947" />
          </linearGradient>
          <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M0 5 5 0" stroke="#aaa499" strokeWidth=".8" />
          </pattern>
        </defs>
        <g fill="url(#brass)">
          <path d="M49 136h6v26l-3 5-3-5zM123 136h6v26l-3 5-3-5z" />
        </g>
        <path d="M35 104 47 76h86l12 28v36H35Z" fill="#2a2926" />
        <path d="M90 139V94" stroke="#77746e" strokeWidth="9" />
        <g className="coil" stroke="url(#brass)" strokeWidth="3" strokeLinecap="round">
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={'M76 ' + (89 + i * 7) + 'q0-2 14 1t14 4q0 2-14 2t-14 1'} />
          ))}
        </g>
        <path d="M49 140v-31l5-11" stroke="#f9cc90" strokeWidth="3" />
        <path className="contact" d="M62 140q-9-18 0-36l6-12" stroke="#e3b579" strokeWidth="3" />
        <g className="stem">
          <path d="M79 37h22v37h16v16H66V74h13z" fill="var(--stem)" />
          <path d="M84 50v21m-10 9h35" stroke="white" strokeOpacity=".5" strokeWidth="3" />
          <path d="M66 84h51v6H66z" fill="#000" opacity=".22" />
          {type === 2 && <path d="M66 89h10m31 0h10" stroke="#aaa" strokeWidth="5" />}
          <path
            d="M25 49 36 12q1-5 7-5Q90 12 137 7q6 0 7 5l11 37Z"
            fill="url(#ceramic)"
            stroke="#f3f0e9"
          />
          <path d="M39 10q51 8 102 0l5 28H34Z" fill="#f2efe7" />
          <path d="M26 48h128" stroke="#8c887f" strokeWidth="3" />
          <text
            ref={legend}
            x="90"
            y="33"
            fontFamily="DM,sans-serif"
            fontSize="22"
            textAnchor="middle"
            fontWeight="600"
            fill="#1d1c1a"
          >
            N
          </text>
        </g>
        <path
          d="M76 73H45l-13 29h-6v9h8v33h45l4 12h14l4-12h45v-33h8v-9h-6l-13-29h-31v8h22l9 25v29H45v-29l9-25h22Z"
          fill="url(#hatch)"
          stroke="#d8d5cb"
          strokeWidth="1.8"
        />
        <path d="M34 111h11m90 0h11M32 102h14m88 0h14" stroke="#faf7ee" strokeWidth="2" />
      </svg>
    </button>
  )
}

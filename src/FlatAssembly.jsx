import React from 'react'

// Lightweight construction drawing for devices without WebGL2.
function Sheet({ i, finish, product }) {
  const {
    data: { keys, finishes },
    geometry: { separateEncoder: knob },
  } = product
  const [left, top, width, height] = product.data.keyBounds ?? finishes[0].bounds
  const { offsetArrows } = product.geometry
  const fiveRows = product.geometry.rowCount === 5
  const view = [left, top, width, height].join(' ')
  const ink = finishes[finish].shell > 0x808080 ? '#d6cdbd' : '#3e3e42'
  const centers = keys.map(({ x, y, w, h }, j) => (
    <use key={j} href={'#part' + i} x={x + w / 2} y={y + h / 2} />
  ))
  if (i === 0) {
    const {
      image,
      bounds: [x, y, w, h, size],
    } = finishes[finish]
    return (
      <svg viewBox={[x, y, w, h].join(' ')}>
        <image href={image} width={size} height={size} />
      </svg>
    )
  }
  if (i === 9 && !knob)
    return (
      <svg viewBox={view}>
        <rect x="788" y="380" width="78" height="52" rx="5" fill="#222" stroke="#aaa" />
        <text x="797" y="415" fill="white">
          NOIR
        </text>
      </svg>
    )
  if (i === 9)
    return (
      <svg viewBox={view}>
        <circle
          cx={offsetArrows ? 889 : fiveRows ? 974 : 914}
          cy={offsetArrows ? 407 : fiveRows ? 344 : 372}
          r={offsetArrows ? 22 : 26}
          fill={ink}
          stroke="#a9a8a1"
          strokeWidth="4"
        />
      </svg>
    )
  return (
    <svg viewBox={view}>
      <defs>
        <g id={'part' + i}>
          {i === 1 ? (
            <>
              <rect
                x="-17"
                y="-17"
                width="34"
                height="34"
                rx="4"
                fill="#e0dcd2"
                stroke="#aba8a4"
                strokeWidth="2"
              />
              <rect x="-13" y="-13" width="26" height="26" rx="3" fill="#f9f3e9" />
              <path d="M-9 0H9M0-9V9" stroke="#dd7f8d" strokeWidth="6" />
            </>
          ) : i === 6 ? (
            <>
              <path d="M-13 0V-13h38" stroke="#6a8176" fill="none" />
              <circle r="6" fill="#101312" />
              <circle cx="-12" r="3" fill="#c8a15c" />
              <circle cx="12" r="3" fill="#c8a15c" />
              <rect x="-6" y="12" width="12" height="4" fill="#959590" />
            </>
          ) : i === 5 ? (
            <circle r="8" />
          ) : (
            <rect x="-17" y="-17" width="34" height="34" rx="2" />
          )}
        </g>
        <mask id={'holes' + i}>
          <rect x={left} y={top} width={width} height={height} fill="white" />
          {i === 2 ? (
            <path
              d={
                offsetArrows
                  ? 'M170 389H844V525H799V570H754V616H170ZM864 434H911V526H864ZM763 578H808V533H855V578H900V625H763Z'
                  : fiveRows
                    ? 'M94 322H936V378H992V604H822V548H796V604H94Z'
                    : knob
                      ? 'M77 345h54v54H77zM178 345h216v54H178zM414 345h216v54H414zM650 345h216v54H650zM77 415h864v270H77z'
                      : 'M145 378h642v56H145zM145 440h790v260H145zM790 378h81v56h-81z'
              }
            />
          ) : i >= 3 && i <= 5 ? (
            centers
          ) : null}
        </mask>
      </defs>
      {i !== 1 && (
        <rect
          x={left + 2}
          y={top + 2}
          width={width - 4}
          height={height - 4}
          rx="18"
          mask={'url(#holes' + i + ')'}
          fill={[null, null, ink, '#bdbdbb', '#414143', '#807f7a', '#233530', '#515155', ink][i]}
          stroke="#888886"
          strokeWidth="4"
        />
      )}
      {i === 2 && !knob && (
        <circle cx="908" cy="406" r="29" fill={ink} stroke="#a9a8a1" strokeWidth="4" />
      )}
      {(i === 1 || i === 6) && centers}
      {i === 8 && (
        <rect
          x={left + 16}
          y={top + 16}
          width={width - 32}
          height={height - 32}
          rx="4"
          stroke="#171715"
          strokeOpacity=".4"
          strokeWidth="8"
          fill="none"
        />
      )}
      {i >= 7 &&
        [left + 36, left + width / 2, left + width - 36].flatMap((x) =>
          [top + 30, top + height - 30].map((y) => (
            <circle key={x + '-' + y} cx={x} cy={y} r="7" stroke="#999" strokeWidth="4" fill="#191917" />
          )),
        )}
    </svg>
  )
}
export function FlatAssembly({ finish, focus, product }) {
  return (
    <div className="flat" aria-hidden="true">
      {product.data.layers.map(([name], i) => (
        <div
          key={name}
          style={{
            zIndex: i === 9 ? 8 : i < 2 ? 10 - i : 9 - i,
            '--z': (i === 9 ? 2.6 : 4 - i) + (focus === i ? 0.22 : 0),
          }}
        >
          <Sheet i={i} finish={finish} product={product} />
        </div>
      ))}
    </div>
  )
}

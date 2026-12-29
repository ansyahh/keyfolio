import okarun from '../../assets/okarun.png'
import jiji from '../../assets/jiji.webp'
import momo from '../../assets/momo.png'
import turbo from '../../assets/turbo.png'
import serpo from '../../assets/serpo.png'
import tactile from '../../assets/StavSounds.mp3'
import linear from '../../assets/alpinemesh.mp3'

export const shop = 'https://s.shopee.co.id/60UIuv7Yyb'

// Each product shot includes a different amount of space around the keyboard.
// Use the same crop for the interactive keys, gallery, and 3D texture.
export const finishes = [
  {
    name: 'Okarun',
    image: okarun,
    bounds: [51, 304, 915, 403, 1080],
    accent: '#a3252e',
    trim: '#eeb34a',
    edge: 0x39383a,
    shell: 0x262423,
  },
  {
    name: 'Jiji',
    image: jiji,
    bounds: [44, 343, 1093, 480, 1254],
    accent: '#544168',
    trim: '#d63539',
    edge: 0x39383a,
    shell: 0x262429,
  },
  {
    name: 'Momo',
    image: momo,
    bounds: [24, 299, 965, 423, 1080],
    accent: '#00836b',
    trim: '#73dcad',
    edge: 0xb3b3b4,
    shell: 0xe0dfdf,
  },
  {
    name: 'Turbo G',
    image: turbo,
    bounds: [65, 313, 891, 391, 1080],
    accent: '#ae7610',
    trim: '#8a231e',
    edge: 0xb3b3b4,
    shell: 0xe2dfda,
  },
  {
    name: 'Serpo',
    image: serpo,
    bounds: [40, 296, 935, 410, 1080],
    accent: '#434755',
    trim: '#ccad92',
    edge: 0xb3b3b4,
    shell: 0xdad9d8,
  },
]
export const switches = [
  {
    name: 'Linear',
    sound: linear,
    volume: 0.46,
    pitch: 0.84,
    copy: 'Haimu Crushed Ice moves smoothly through each keystroke.',
  },
  {
    name: 'Tactile',
    sound: tactile,
    volume: 0.9,
    pitch: 1,
    copy: 'Haimu Sea Salt adds a distinct bump as you press each key.',
  },
]
export const specs = [
  [
    'Layout & dimensions',
    [
      ['Layout', '75% · 79 keys + rotary encoder'],
      ['Size', '323 × 141 × 33 mm'],
      ['Weight', '750 ± 5 g'],
      ['Remapping', 'VIA'],
    ],
  ],
  [
    'Materials & mounting',
    [
      ['Case', 'ABS plastic'],
      ['Mount', 'Silicone gasket'],
      ['Plate', 'Polycarbonate'],
      ['Damping', 'IXPE, EVA and case foam'],
      ['Keycaps', 'Dye-sublimated PBT'],
      ['Stabilizers', 'Pre-lubed'],
      ['PCB', 'South-facing, 3/5-pin hot-swap'],
      ['Linear switch', 'Haimu Crushed Ice'],
      ['Tactile switch', 'Haimu Sea Salt'],
    ],
  ],
  [
    'Power & connectivity',
    [
      ['Battery', '4,000 mAh'],
      ['Wired', 'USB-C'],
      ['Wireless', 'Bluetooth and 2.4 GHz'],
      ['Systems', 'Windows & macOS'],
    ],
  ],
  [
    'In the box',
    [
      ['Keyboard', 'Oddity75 Dan Da Dan'],
      ['Cable', 'USB-C'],
      ['Tools', 'Keycap and switch puller'],
      ['Spares', '1 switch and 3 novelty keycaps'],
      ['Warranty', '1 year, limited'],
    ],
  ],
]

// Coordinates in the Okarun photograph. One switch pitch is 54 pixels.
export const keys = []
function row(y, cuts, labels) {
  labels.split(' ').forEach((label, i) => {
    const x = cuts[i],
      w = cuts[i + 1] - x
    keys.push({ x, y, w, h: 54, label, u: (x + w / 2 - 509) / 54, v: (506 - y - 27) / 54 })
  })
}
const sequence = (start, count) => Array.from({ length: count }, (_, i) => start + i * 54)
row(345, [77, 131], 'Esc')
row(345, sequence(178, 5), 'F1 F2 F3 F4')
row(345, sequence(414, 5), 'F5 F6 F7 F8')
row(345, sequence(650, 5), 'F9 F10 F11 F12')
row(415, [...sequence(77, 14), 887], '` 1 2 3 4 5 6 7 8 9 0 - = Backspace')
row(469, [77, ...sequence(158, 13), 887], 'Tab Q W E R T Y U I O P [ ] \\')
row(523, [77, ...sequence(172, 12), 887], "Caps A S D F G H J K L ; ' Enter")
row(577, [77, ...sequence(199, 11), 833], 'Shift Z X C V B N M , . / Shift')
row(631, [77, 145, 212, 280, 618, 685, 752], 'Ctrl Super Alt Space Alt Fn')
;['Delete', 'PgUp', 'PgDn'].forEach((label, i) => row(415 + i * 54, [887, 941], label))
row(577, [833, 887], '↑')
row(631, [779, 833, 887, 941], '← ↓ →')

export const layers = [
  ['Dye-sub PBT', 'The artwork and legends are dye-sublimated into PBT keycaps.'],
  ['Hot-swap switches', 'Swap 3-pin or 5-pin switches without soldering.'],
  ['ABS frame', 'The top frame holds the compact layout and leaves space for a rotary encoder.'],
  ['Gasket plate', 'Silicone gaskets support a flexible polycarbonate plate.'],
  ['EVA foam', 'EVA foam dampens resonance between the plate and the circuit board.'],
  ['IXPE pad', 'A thin IXPE layer sits beneath the switches.'],
  ['VIA PCB', 'Remap the keyboard in VIA. The switches face south.'],
  ['Case foam', 'Foam helps dampen sound inside the lower case.'],
  ['Lower case', 'The lower ABS shell houses the 4,000 mAh battery.'],
  ['Rotary encoder', 'Turn the knob in the top-right corner to adjust volume.'],
]

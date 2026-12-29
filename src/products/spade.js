import tactile from '../../assets/StavSounds.mp3'
import linear from '../../assets/alpinemesh.mp3'
import greyTop from '../../assets/spade-grey-top.jpg'
import greySide from '../../assets/spade-grey-side.jpg'
import greyBase from '../../assets/spade-grey-base.jpg'
import greyPlate from '../../assets/spade-grey-plate.jpg'
import greyProfile from '../../assets/spade-grey-profile.jpg'
import blackTop from '../../assets/spade-black-top.jpg'
import blackSide from '../../assets/spade-black-side.jpg'
import blackBase from '../../assets/spade-black-base.jpg'
import blackPlate from '../../assets/spade-black-plate.jpg'
import blackProfile from '../../assets/spade-black-profile.jpg'
import goldTop from '../../assets/spade-gold-top.jpg'
import goldSide from '../../assets/spade-gold-side.jpg'
import goldBase from '../../assets/spade-gold-base.jpg'
import goldPlate from '../../assets/spade-gold-plate.jpg'
import goldProfile from '../../assets/spade-gold-profile.jpg'

export const pictures = [
  [greyTop, greySide, greyBase, greyPlate, greyProfile],
  [blackTop, blackSide, blackBase, blackPlate, blackProfile],
  [goldTop, goldSide, goldBase, goldPlate, goldProfile],
]

export const views = ['Top', 'Side', 'Base', 'Barebone', 'Profile']
export const shop = 'https://s.shopee.co.id/3LTXnMuwiq'
export const finishes = [
  {
    name: 'Titan Grey',
    image: greyTop,
    bounds: [62, 291, 962, 340, 1080],
    accent: '#726c63',
    trim: '#b49359',
    edge: 0x69645e,
    shell: 0xa29b93,
  },
  {
    name: 'Obsidian Black',
    image: blackTop,
    bounds: [155, 365, 772, 272, 1080],
    accent: '#242424',
    trim: '#b49359',
    edge: 0x151515,
    shell: 0x242424,
  },
  {
    name: 'Pale Golden',
    image: goldTop,
    bounds: [155, 362, 776, 275, 1080],
    accent: '#bcab91',
    trim: '#956932',
    edge: 0x918571,
    shell: 0xd4c7ae,
  },
]
export const switches = [
  {
    name: 'Linear',
    sound: linear,
    volume: 0.46,
    pitch: 0.9,
    copy: 'A smooth press from the top of the stroke to the bottom.',
  },
  {
    name: 'Tactile',
    sound: tactile,
    volume: 0.85,
    pitch: 0.95,
    copy: 'A subtle bump under your finger marks each keystroke.',
  },
]

export const specs = [
  [
    'Layout & dimensions',
    [
      ['Layout', '65% · 66 keys + multimedia knob'],
      ['Options', 'ANSI, ISO or split spacebar'],
      ['Size', '326 × 114 × 31 mm'],
      ['Weight', '1,355 ± 10 g'],
      ['Remapping', 'QMK/VIA'],
    ],
  ],
  [
    'Materials & mounting',
    [
      ['Case', '6063 aluminum'],
      ['Mount', 'Silicone gasket'],
      ['Plate', 'Flex-cut polycarbonate'],
      ['Optional plate', 'FR4, sold separately'],
      ['Damping', 'IXPE pad, Poron plate and case foam'],
      ['Keycaps', 'Dye-sublimated PBT'],
      ['Stabilizers', 'Pre-lubed'],
      ['PCB', 'Flex-cut, south-facing, 3/5-pin hot-swap'],
    ],
  ],
  [
    'Power & connectivity',
    [
      ['Battery', '4,000 mAh'],
      ['Wired', 'USB-C'],
      ['Wireless', 'Bluetooth 5.0 and 2.4 GHz'],
      ['Systems', 'Windows & macOS'],
    ],
  ],
  [
    'In the box',
    [
      ['Keyboard', 'Spade65 QMK/VIA, fully assembled'],
      ['Storage', 'Carrying case'],
      ['Connection', 'Coiled USB-C cable and 2.4 GHz receiver'],
      ['Tools', 'Keycap and switch puller, 1.5 mm hex key'],
      ['Spares', '3 switches, ISO and split spacebar keycaps'],
      ['Warranty', '1 year, limited'],
    ],
  ],
]

// ANSI layout measured on the Titan Grey photograph, 56 pixels per unit.
export const keys = []
function row(y, labels, widths = {}) {
  let x = 95
  labels.split(' ').forEach((label, i) => {
    const w = (widths[i] || 1) * 56
    if (label !== '_')
      keys.push({ x, y, w, h: 56, label, u: (x + w / 2 - 543) / 56, v: (461 - y - 28) / 56 })
    x += w
  })
}
row(323, 'Esc 1 2 3 4 5 6 7 8 9 0 - = Backspace', { 13: 2 })
row(379, 'Tab Q W E R T Y U I O P [ ] \\ Delete', { 0: 1.5, 13: 1.5 })
row(435, "Caps A S D F G H J K L ; ' Enter PgUp", { 0: 1.75, 12: 2.25 })
row(491, 'Shift Z X C V B N M , . / Shift ↑ PgDn', { 0: 2.25, 11: 1.75 })
row(547, 'Ctrl Super Alt Space Fn Alt _ ← ↓ →', {
  0: 1.25,
  1: 1.25,
  2: 1.25,
  3: 6.25,
  4: 1.25,
  5: 1.25,
  6: 0.5,
})

export const layers = [
  ['Dye-sub PBT', 'Swap the long spacebar for a split pair, or fit the included ISO Enter key.'],
  ['Hot-swap switches', 'The sockets accept both 3-pin and 5-pin switches.'],
  ['Aluminum frame', 'The 6063 aluminum frame wraps around five rows of keys and a volume knob.'],
  ['Gasket plate', 'Silicone gaskets cushion the flex-cut polycarbonate plate.'],
  [
    'Poron foam',
    'This foam fills the space between the plate and PCB to soften the sound of each press.',
  ],
  ['IXPE pad', 'A thin sheet of IXPE sits directly under the switches.'],
  ['QMK/VIA PCB', 'Remap the keys in VIA. Cuts in the circuit board let it flex under pressure.'],
  ['Case foam', 'A second layer of Poron absorbs resonance inside the case.'],
  [
    'Lower case',
    'The aluminum base houses the 4,000 mAh battery. Look for the Art Deco detail along the sides.',
  ],
  ['Rotary encoder', 'Turn the knob above the Delete key to adjust the volume.'],
]

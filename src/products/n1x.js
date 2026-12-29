import tactile from '../../assets/StavSounds.mp3'
import linear from '../../assets/alpinemesh.mp3'
import blackTop from '../../assets/n1x-black-top.jpg'
import blackSide from '../../assets/n1x-black-side.jpg'
import blackBase from '../../assets/n1x-black-base.jpg'
import blackAngle from '../../assets/n1x-black-angle.jpg'
import blackProfile from '../../assets/n1x-black-profile.jpg'
import whiteTop from '../../assets/n1x-white-top.jpg'
import whiteSide from '../../assets/n1x-white-side.jpg'
import whiteBase from '../../assets/n1x-white-base.jpg'
import whiteAngle from '../../assets/n1x-white-angle.jpg'
import whiteProfile from '../../assets/n1x-white-profile.jpg'

export const shop = 'https://s.shopee.co.id/7pvxBHKxFm'
export const pictures = [
  [blackTop, blackSide, blackBase, blackAngle, blackProfile],
  [whiteTop, whiteSide, whiteBase, whiteAngle, whiteProfile],
]
export const views = ['Top', 'Side', 'Base', 'Angled', 'Profile']
export const finishes = [
  {
    name: 'Zest',
    image: blackTop,
    bounds: [157, 362, 767, 284, 1080],
    titleColor: '#b04e15',
    accent: '#202023',
    trim: '#de7322',
    edge: 0x343436,
    shell: 0x1c1c1e,
    glow: 0xf47b32,
  },
  {
    name: 'Citron',
    image: whiteTop,
    bounds: [160, 361, 756, 281, 1080],
    titleColor: '#647834',
    accent: '#eaece5',
    trim: '#99ad39',
    edge: 0xcfd3ca,
    shell: 0xf2f2ee,
    glow: 0xb2eb45,
  },
]
export const switches = [
  {
    name: 'Linear',
    sound: linear,
    volume: 0.46,
    pitch: 0.96,
    copy: 'KTT KU Orange has a smooth, uninterrupted stroke.',
  },
  {
    name: 'Tactile',
    sound: tactile,
    volume: 0.85,
    pitch: 1.06,
    copy: 'KTT KU Brown adds a small bump as the key moves down.',
  },
]

export const specs = [
  [
    'Layout & controls',
    [
      ['Layout', '65% · 66 keys + multimedia knob'],
      ['Weight', '700 g'],
      ['Lighting', 'Side-glow RGB'],
      ['Remapping', 'QMK/VIA'],
    ],
  ],
  [
    'Materials & mounting',
    [
      ['Mount', 'Silicone gasket, optional Poron foam'],
      ['Plate', 'POM'],
      ['Damping', 'IXPE switch pad, Poron plate and case foam'],
      ['Keycaps', 'Dye-sublimated PBT'],
      ['Stabilizers', 'Pre-lubed, screw-in PCB mount'],
      ['Switch sockets', 'South-facing, 3/5-pin hot-swap'],
      ['Linear', 'KTT KU Orange'],
      ['Tactile', 'KTT KU Brown'],
    ],
  ],
  [
    'Power & connectivity',
    [
      ['Battery', '3,000 mAh'],
      ['Wired', 'USB-C, 1.8 m cable'],
      ['Wireless', '2.4 GHz and Bluetooth'],
      ['Bluetooth pairing', 'Up to 3 devices'],
    ],
  ],
  [
    'Included extras',
    [
      ['Keycaps', 'Novelty and accent keys'],
      ['Damping', 'Paper tape for the Tempest mod'],
    ],
  ],
]

// The navigation cluster and arrows sit apart from the five main rows.
export const keys = []
function row(x, y, labels, widths = {}) {
  labels.split(' ').forEach((label, i) => {
    const w = (widths[i] || 1) * 44.8
    keys.push({ x, y, w, h: 44.8, label, u: (x + w / 2 - 540.5) / 44.8, v: (504 - y - 22.4) / 44.8 })
    x += w
  })
}
row(171, 390, 'Esc 1 2 3 4 5 6 7 8 9 0 - = Backspace', { 13: 2 })
row(171, 435, 'Tab Q W E R T Y U I O P [ ] \\', { 0: 1.5, 13: 1.5 })
row(171, 480, "Caps A S D F G H J K L ; ' Enter", { 0: 1.75, 12: 2.25 })
row(171, 525, 'Shift Z X C V B N M , . / Shift', { 0: 2.25, 11: 1.75 })
row(171, 570, 'Ctrl Super Alt Space Alt Fn Ctrl', { 0: 1.25, 1: 1.25, 2: 1.25, 3: 6.25 })
row(865, 435, 'PrtSc')
row(865, 480, 'Delete')
row(809, 534, '↑')
row(764, 579, '← ↓ →')

export const layers = [
  ['Dye-sub PBT', 'Use the included novelty keycaps to add a contrasting spacebar, Enter or Escape key.'],
  ['Hot-swap switches', 'Choose a linear or tactile feel. The sockets accept 3-pin and 5-pin switches.'],
  [
    'Upper frame',
    'The arrows sit a little lower than the rest of the keys, making them easy to find by touch.',
  ],
  ['POM plate', 'Silicone gaskets support the POM plate. Poron foam is an alternative gasket material.'],
  ['Poron foam', 'Poron between the plate and the PCB softens the sound of each keystroke.'],
  ['IXPE pad', 'A thin layer of IXPE cushions the switches where they meet the PCB.'],
  [
    'QMK/VIA PCB',
    'Remap the keys in VIA. The screw-in stabilizers attach directly to the circuit board.',
  ],
  ['Case foam', 'A second layer of Poron reduces resonance in the lower case.'],
  ['Lower case', 'The base holds a 3,000 mAh battery. RGB light runs along the sides.'],
  ['Rotary encoder', 'The multimedia knob sits above Print Screen, separate from the top row.'],
]

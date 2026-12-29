import top from '../../assets/timeless82-se-genesis-top.jpg'
import side from '../../assets/timeless82-se-genesis-side.jpg'
import base from '../../assets/timeless82-se-genesis-base.jpg'
import front from '../../assets/timeless82-se-genesis-front.jpg'
import profile from '../../assets/timeless82-se-genesis-profile.jpg'
import linear from '../../assets/alpinemesh.mp3'
import * as standard from './timeless'

export const shop = 'https://s.shopee.co.id/1gLJqjJtTc'
export const pictures = [[top, side, front, base, profile]]
export const finishes = [
  {
    name: 'Genesis',
    image: top,
    bounds: [158, 332, 764, 336, 1080],
    accent: '#273049',
    trim: '#f4e5ca',
    shell: 0x30364a,
    edge: 0x151927,
  },
]
// Both Timeless82 versions share the same ANSI layout. Map the original key
// coordinates to the crop of the Special Edition when drawing and playing it.
export const keys = standard.keys
export const keyBounds = standard.finishes[0].bounds
export const switches = [
  {
    name: 'KTT KU Orange · Linear',
    sound: linear,
    volume: 0.46,
    pitch: 0.9,
    copy: 'A smooth keystroke all the way down, with no tactile bump.',
  },
]
export const specs = [
  [
    'Layout & dimensions',
    [
      ['Edition', 'Timeless82 V2 Special Edition'],
      ['Finish', 'Genesis · Dark Blue'],
      ['Layout', '75% · 81 keys, TFT LCD and dial'],
      ['Size', '331 × 146 × 27 mm'],
      ['Weight', '840 ± 10 g'],
      ['Remapping', 'QMK/VIA'],
      ['Options', 'ANSI, ISO, 7u spacebar and stepped Caps Lock'],
    ],
  ],
  [
    'Materials & mounting',
    [
      ['Case', 'ABS plastic'],
      ['Mount', 'Silicone gasket'],
      ['Plates', 'Flex-cut polycarbonate and FR4'],
      ['Damping', 'IXPE pad, Poron plate and case foam'],
      ['Keycaps', 'Double-shot PBT'],
      ['Switch', 'KTT KU Orange · Linear'],
      ['Stabilizers', 'Pre-lubed, PCB-mounted'],
      ['PCB', 'Flex-cut, south-facing, 3/5-pin hot-swap'],
    ],
  ],
  [
    'Power & connectivity',
    [
      ['Battery', '6,000 mAh'],
      ['Wired', 'USB-C'],
      ['Wireless', '2.4 GHz receiver'],
      ['Bluetooth', 'Up to 3 devices'],
      ['Systems', 'Windows & macOS'],
    ],
  ],
  [
    'In the box',
    [
      ['Keyboard', 'Timeless82 V2 SE · Genesis'],
      ['Connection', 'Braided USB-C cable and 2.4 GHz receiver'],
      ['Accessories', 'FR4 multi-layout plate and Tempest tape'],
      ['Keycaps', '11 accent keycaps'],
      ['Tools', 'Keycap and switch puller'],
      ['Spares', 'Extra switch and 7u stabilizer'],
      ['Warranty', '1 year, limited'],
    ],
  ],
]
export const layers = [
  ['Double-shot PBT', 'The dark blue Genesis set pairs ivory accents with a second set of 11 keycaps.'],
  [
    'Linear switches',
    'The KU Orange switches fit hot-swap sockets that also accept other 3-pin or 5-pin switches.',
  ],
  ['ABS frame', 'The dark blue frame surrounds the keys, display and rotary dial.'],
  [
    'Gasket plate',
    'Silicone gaskets support a flex-cut polycarbonate plate. An FR4 plate is also included.',
  ],
  ['Poron foam', 'A layer of Poron fills the space between the plate and the PCB.'],
  ['IXPE pad', 'A thin IXPE sheet sits directly beneath the switches.'],
  ['QMK/VIA PCB', 'The flex-cut board supports key remapping and multiple layouts.'],
  ['Case foam', 'A second layer of Poron absorbs resonance inside the lower shell.'],
  ['Lower case', 'The ABS base houses the 6,000 mAh battery.'],
  ['TFT display', 'The LCD sits between the function keys and the rotary dial.'],
]

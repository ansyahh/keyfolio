import black from '../../assets/black-0.jpg'
import blackSide from '../../assets/black-1.jpg'
import blackBottom from '../../assets/black-2.jpg'
import blackFront from '../../assets/black-3.jpg'
import blackProfile from '../../assets/black-4.jpg'
import beige from '../../assets/beige-0.jpg'
import beigeSide from '../../assets/beige-1.jpg'
import beigeBottom from '../../assets/beige-2.jpg'
import beigeFront from '../../assets/beige-3.jpg'
import beigeProfile from '../../assets/beige-4.jpg'
import tactile from '../../assets/StavSounds.mp3'
import soft from '../../assets/soft.mp3'
import linear from '../../assets/alpinemesh.mp3'
export const pictures = [
  [black, blackSide, blackFront, blackBottom, blackProfile],
  [beige, beigeSide, beigeFront, beigeBottom, beigeProfile],
]
export const finishes = [
  {
    name: 'Black',
    image: black,
    bounds: [131, 354, 819, 359, 1080],
    accent: '#282828',
    shell: 0x27272a,
    edge: 0x39383a,
  },
  {
    name: 'Beige',
    image: beige,
    bounds: [131, 356, 819, 357, 1080],
    accent: '#d6c9ac',
    shell: 0xded4c3,
    edge: 0xc9c1b3,
  },
]
export const shop = 'https://s.shopee.co.id/70MmrWIA8Q'
export const switches = [
  {
    name: 'Tactile',
    sound: tactile,
    volume: 0.9,
    pitch: 1,
    copy: 'A small bump marks the moment a keystroke registers.',
  },
  {
    name: 'Linear',
    sound: linear,
    volume: 0.46,
    pitch: 0.84,
    copy: 'One smooth movement from the top of the stroke to the bottom.',
  },
  {
    name: 'Silent',
    sound: soft,
    volume: 0.36,
    pitch: 0.92,
    copy: 'Damping softens both the downstroke and the return.',
  },
]
export const specs = [
  [
    'Layout & controls',
    [
      ['Format', '75% · 81 keys'],
      ['Display', 'TFT LCD'],
      ['Dial', 'Programmable via VIA'],
      ['Layouts', 'ANSI, ISO, 7u spacebar, split backspace, stepped Caps Lock'],
    ],
  ],
  [
    'Materials & mounting',
    [
      ['Case', 'ABS plastic'],
      ['Mount', 'Silicone gasket'],
      ['Plate', 'Polycarbonate'],
      ['Damping', 'IXPE, Poron, silicone'],
      ['Keycaps', 'Double-shot PBT'],
      ['PCB', 'Flex-cut, VIA compatible'],
      ['Sockets', 'Hot-swap, 3 or 5 pin'],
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
      ['Keyboard', 'Timeless82 V2'],
      ['Connection', 'Braided USB-C cable and 2.4 GHz dongle'],
      ['Tools', 'Keycap and switch puller'],
      ['Spares', 'Extra switch and 7u stabilizer'],
      ['Warranty', '1 year, limited'],
    ],
  ],
]
// Key boundaries measured on the 1080px top view. Keep authentic legends on the model.
const keys = []
function row(y, cuts, labels, h = 48) {
  const names = labels.split(' ')
  for (let j = 0; j < names.length; j++) {
    const x = cuts[j],
      w = cuts[j + 1] - x
    keys.push({ x, y, w, h, label: names[j], u: (x + w / 2 - 540) / 48, v: (534 - y - h / 2) / 48 })
  }
}
const sequence = (a, b) => Array.from({ length: b }, (_, i) => a + i * 48)
row(380, [145, 196], 'Esc', 51)
row(380, sequence(205, 13), 'F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12', 51)
row(444, [...sequence(145, 14), 861], '` 1 2 3 4 5 6 7 8 9 0 - = Backspace')
row(492, [145, ...sequence(217, 13), 861], 'Tab Q W E R T Y U I O P [ ] \\')
row(540, [145, ...sequence(229, 12), 861], "Caps A S D F G H J K L ; ' Enter")
row(588, [145, ...sequence(252, 11), 815], 'Shift Z X C V B N M , . / Shift')
row(636, [145, 205, 265, 325, 625, 673, 721, 769], 'Ctrl Super Alt Space Alt Fn Ctrl')
;['Print', 'Delete', 'PgUp', 'PgDn'].forEach((n, i) => row(444 + 48 * i, [885, 935], n))
row(600, [826, 875], '↑')
row(648, [778, 826, 875, 924], '← ↓ →')
export { keys }
export const layers = [
  ['Double-shot PBT', 'The legends are moulded into each keycap so the letters stay sharp.'],
  ['Hot-swap switches', 'The sockets accept 3-pin and 5-pin switches without soldering.'],
  ['ABS frame', 'The top frame surrounds the keys, TFT display and programmable dial.'],
  ['Gasket plate', 'A polycarbonate plate sits on silicone gaskets so it can flex slightly.'],
  ['Poron foam', 'Foam fills the space beneath the plate to dampen hollow sounds.'],
  ['IXPE pad', 'A thin layer of IXPE sits between the switches and the circuit board.'],
  ['Flex-cut PCB', 'The PCB registers each press. VIA lets you remap keys and the dial.'],
  ['Silicone foam', 'The silicone layer reduces resonance inside the lower case.'],
  ['Lower case', 'The ABS base supports the keyboard assembly.'],
  ['TFT display', 'The screen next to the dial shows the current connection mode.'],
]

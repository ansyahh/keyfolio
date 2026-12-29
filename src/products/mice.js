import { photos } from './mousePhotos'

const models = [
  {
    slug: 'e1',
    name: 'Ergonomic E1',
    title: 'Ergonomic',
    suffix: 'E1',
    shape: 'Ergonomic',
    weight: 56,
    shop: 'https://s.shopee.co.id/4qIM5ClWW6',
    background: '#dedfd1',
    titleColor: '#59623f',
    switchName: 'Huano Blue Blue Dot',
    defaultFinish: 0,
  },
  {
    slug: 's1',
    name: 'Symmetric S1',
    title: 'Symmetric',
    suffix: 'S1',
    shape: 'Symmetric',
    weight: 56,
    shop: 'https://s.shopee.co.id/4fyvstm9r5',
    background: '#e6dccf',
    titleColor: '#935637',
    switchName: 'Huano Blue Dot',
    defaultFinish: 1,
  },
  {
    slug: 'm2-nex',
    name: 'M2-NEX',
    title: 'M2',
    suffix: '-NEX',
    shape: 'Symmetric',
    weight: 63,
    shop: 'https://s.shopee.co.id/W9MvF21JI',
    background: '#d5dce0',
    titleColor: '#405d74',
    switchName: 'Huano Blue Dot',
    defaultFinish: 0,
  },
]
export const mice = models.map((m, i) => {
  const dock = i < 2
  const pictures = photos[i]
  const size = dock ? 1080 : 640
  const finishes = ['Black', 'White'].map((name, j) => ({
    name,
    image: pictures[j][0],
    bounds: [0, 0, size, size, size],
    accent: j ? '#efeeea' : '#232324',
    photoClass: ['e1-photo', 's1-photo', 'm2-photo'][i],
  }))
  const views = dock
    ? ['Top', 'Angled', 'Left side', 'Charging dock', 'Base']
    : ['Top', 'Angled', 'Side', 'Front', 'Rear']
  const layers = [
    ['Main buttons', 'The left and right buttons move independently to press the switches below.'],
    ['Upper shell', m.shape + ' shell with a total mouse weight of ' + m.weight + ' g.'],
    [
      'Scroll wheel',
      'The ' + (dock ? 'F-Switch' : 'TTC Black') + ' encoder reads each turn of the wheel.',
    ],
    ['Battery', 'A 500 mAh cell powers up to ' + (dock ? '52' : '36') + ' hours of wireless use.'],
    ['Switches', m.switchName + ' switches are rated for 50 million clicks.'],
    ['Circuit board', 'The board handles input over USB-C, Bluetooth 5.0 and 2.4 GHz wireless.'],
    ['Optical sensor', 'The PixArt PAW3311 tracks movement at up to 12,000 DPI.'],
    [
      'Base plate',
      dock
        ? 'Charging contacts connect the mouse to its dock.'
        : 'The base holds the sensor lens in place and supports the glide feet.',
    ],
  ]
  const specs = [
    [
      'Shape & sensor',
      [
        ['Shape', m.shape],
        ['Weight', m.weight + ' g'],
        ['Sensor', 'PixArt PAW3311'],
        ['Sensitivity', 'Up to 12,000 DPI'],
        ['Polling rate', 'Up to 1,000 Hz'],
        ...(i === 2 ? [['Grip styles', 'Claw, fingertip and palm']] : []),
      ],
    ],
    [
      'Buttons & scroll wheel',
      [
        ['Switches', m.switchName],
        ['Rated life', '50 million clicks'],
        ['Scroll encoder', dock ? 'F-Switch' : 'TTC Black'],
        ...(i === 1 ? [['Chipset', 'YJX2012']] : []),
      ],
    ],
    [
      'Power & connectivity',
      [
        ['Battery', '500 mAh'],
        ['Battery life', dock ? 'Up to 52 hours' : 'Up to 36 hours'],
        ['Wireless', '2.4 GHz and Bluetooth 5.0'],
        ['Wired', 'USB-C'],
        ['Charging', dock ? 'USB-C and charging dock' : 'USB-C'],
      ],
    ],
    [
      'Edition & support',
      [
        ['Model', 'NOIR ' + m.name],
        ['Colors', 'Black and White'],
        ...(dock ? [['Bundle', 'Mouse and charging dock']] : []),
        ['Software', 'NOIR Device Hub'],
        ['Warranty', '1 year, limited'],
      ],
    ],
  ]
  return {
    ...m,
    brand: 'noir',
    kind: 'mouse',
    connection: 'Wireless',
    dock,
    keywords: [
      'mouse',
      'mice',
      'gaming',
      'PAW3311',
      'Bluetooth',
      'USB-C',
      m.weight + 'g',
      dock ? 'charging dock' : 'M2 NEX',
    ],
    geometry: { pose: [0, 1] },
    data: { layers, shop: m.shop, pictures, views, finishes, specs },
  }
})

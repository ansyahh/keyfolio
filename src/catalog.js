import { mice } from './products/mice'
import * as special from './products/timelessSE'
import * as n1x from './products/n1x'
import * as spade from './products/spade'
import * as timeless from './products/timeless'
import * as oddity from './products/oddity'
import { Wordmark } from './Brand'

// Brand IDs and model slugs are used in shareable URLs.
export const brands = {
  noir: { name: 'NOIR', Logo: Wordmark },
}

export const products = [
  {
    brand: 'noir',
    slug: 'timeless82-v2',
    name: 'Timeless82 V2',
    suffix: ' V2',
    superscript: true,
    titleColor: '#a3342a',
    layout: '75%',
    connection: 'Wireless',
    data: timeless,
    defaultFinish: 1,
    background: '#e8e4da',
    geometry: { pitch: 48, firstRow: 396, separateEncoder: false, compactFit: 0.947, pose: [0, 1] },
  },
  {
    brand: 'noir',
    slug: 'oddity75',
    name: 'Oddity75',
    suffix: '75',
    edition: 'Dan Da Dan',
    layout: '75%',
    connection: 'Wireless',
    data: oddity,
    defaultFinish: 0,
    background: '#ead7cf',
    geometry: {
      pitch: 54,
      firstRow: 360,
      separateEncoder: true,
      compactFit: 0.92,
      pose: [0, 0.37, -0.26, 0.72, 0.08],
    },
  },
  {
    brand: 'noir',
    slug: 'spade65',
    titleColor: '#896539',
    name: 'Spade65',
    suffix: '65',
    layout: '65%',
    connection: 'Wireless',
    data: spade,
    defaultFinish: 0,
    background: '#d1deda',
    geometry: {
      pitch: 56,
      firstRow: 323,
      rowCount: 5,
      separateEncoder: true,
      compactFit: 0.95,
      pose: [0.4, -0.14, 0.8],
      floatingCaps: [
        [98, 326, 50],
        [491, 326, 50],
        [882, 494, 50],
        [826, 550, 50],
      ],
    },
  },
  {
    brand: 'noir',
    slug: 'n1x',
    name: 'N1/X',
    suffix: '/X',
    layout: '65%',
    connection: 'Wireless',
    data: n1x,
    defaultFinish: 0,
    background: '#e7dfc8',
    geometry: {
      pitch: 44.8,
      firstRow: 390,
      rowCount: 5,
      separateEncoder: true,
      offsetArrows: true,
      compactFit: 0.95,
      pose: [0.1, 0.75],
      floatingCaps: [
        [174, 393, 39],
        [487, 393, 39],
        [812, 537, 39],
        [767, 582, 39],
      ],
    },
  },
  {
    brand: 'noir',
    slug: 'timeless82-v2-se',
    name: 'Timeless82 V2 SE',
    suffix: ' V2 SE',
    superscript: true,
    titleColor: '#34476d',
    layout: '75%',
    connection: 'Wireless',
    keywords: ['Special Edition', 'Dark Blue', 'KU Orange'],
    data: special,
    defaultFinish: 0,
    background: '#d4dce9',
    geometry: { pitch: 48, firstRow: 396, separateEncoder: false, compactFit: 0.947, pose: [0.18] },
  },
  ...mice,
].map((product) => ({
  kind: 'keyboard',
  ...product,
  keyCount: product.data.keys?.length ?? product.keyCount,
  id: product.brand + '/' + product.slug,
  maker: brands[product.brand],
  fullName: [product.name, product.edition].filter(Boolean).join(' '),
}))

export const productUrl = (product, section = '') => '#/' + product.id + (section ? '/' + section : '')

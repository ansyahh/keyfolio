import { mouseAssets } from './packMice.mjs'
import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const bundle = await build({
  plugins: [mouseAssets],
  stdin: {
    contents:
      "export * from './src/catalog.js';export * from './src/model.js';export {Texture,Box3,Vector3} from 'three'",
    resolveDir: process.cwd(),
  },
  platform: 'node',
  bundle: true,
  format: 'cjs',
  loader: { '.png': 'dataurl', '.webp': 'dataurl', '.mp3': 'dataurl', '.jpg': 'dataurl' },
  write: false,
})
const m = { exports: {} }
new Function('require', 'module', bundle.outputFiles[0].text)(require, m)
const { products, createModel, Texture, Box3, Vector3 } = m.exports
const expected = {
  'noir/e1': [0, 2, 0, '4qIM5ClWW6'],
  'noir/s1': [0, 2, 0, '4fyvstm9r5'],
  'noir/m2-nex': [0, 2, 0, 'W9MvF21JI'],
  'noir/timeless82-v2-se': [81, 1, 1, '1gLJqjJtTc'],
  'noir/n1x': [66, 2, 2, '7pvxBHKxFm'],
  'noir/spade65': [66, 3, 2, '3LTXnMuwiq'],
  'noir/timeless82-v2': [81, 2, 3, '70MmrWIA8Q'],
  'noir/oddity75': [79, 5, 2, '60UIuv7Yyb'],
}
assert.equal(new Set(products.map((p) => p.id)).size, products.length)
const mice = products.filter((p) => p.kind === 'mouse')
assert.equal(new Set(mice.map((p) => p.data.shop)).size, mice.length)
for (const mouse of mice) assert.match(mouse.data.shop, /^https:\/\/s\.shopee\.co\.id\/\w+$/)
for (const id of Object.keys(expected)) assert(products.some((p) => p.id === id))
for (const product of products) {
  const { keys = [], finishes, switches = [], shop, layers } = product.data
  const counts = expected[product.id]
  assert.ok(product.maker && finishes[product.defaultFinish])
  if (counts) {
    assert.equal(keys.length, counts[0])
    assert.equal(finishes.length, counts[1])
    assert.equal(switches.length, counts[2])
    assert.equal(shop, 'https://s.shopee.co.id/' + counts[3])
  }
  if (product.kind === 'mouse') {
    assert.ok(product.weight > 0 && product.data.views.length === 5)
    assert.equal(product.data.pictures.length, finishes.length)
    for (const views of product.data.pictures) {
      assert.equal(views.length, 5)
      for (const src of views) assert.match(src, /^data:image\/(jpeg|webp|png);base64,/)
    }
  } else assert.ok(product.keyCount > 0)

  for (const { image: data } of finishes) assert.match(data, /^data:image\/(png|jpeg|webp);base64,/)

  const page = readFileSync('dist/index.html', 'utf8')
  assert.ok(shop && page.includes(shop))
  assert.ok(!page.includes('noirgear.com') && !page.includes('https://shopee.co.id/'))
  if (product.id === 'noir/n1x') {
    assert.deepEqual(
      product.data.pictures.map((views) => views.length),
      [5, 5],
    )
    assert.equal(new Set(keys.map((k) => k.y)).size, 7)
    assert.equal(keys.filter((k) => ['↑', '↓', '←', '→'].includes(k.label)).length, 4)
    for (const key of keys) {
      const [x, y, w, h] = finishes[0].bounds
      assert.ok(key.x >= x && key.y >= y && key.x + key.w <= x + w && key.y + key.h <= y + h)
    }
  }
  assert.ok(!/<(script|link)[^>]+(?:src|href)="https?:/i.test(page))
  if (!product.geometry) continue
  for (const k of keys) assert.ok(k.w > 0 && k.x >= 0 && k.y >= 0 && k.x + k.w <= finishes[0].bounds[4])
  assert.equal(new Set(switches.map((s) => s.sound)).size, switches.length)
  for (const { sound } of switches) assert.ok(sound.length > 1000 && sound.includes('base64,'))
  globalThis.devicePixelRatio = 1
  let camera, parts
  const renderer = {
    shadowMap: {},
    setPixelRatio() {},
    setSize() {},
    render(scene, cam) {
      scene.updateMatrixWorld(true)
      cam.updateMatrixWorld(true)
      parts = scene.children[0].children[0].children
      camera = cam
    },
  }
  const model = createModel({ clientWidth: 1366 }, () => {}, product, {
    renderer,
    loader: {
      load() {
        return new Texture()
      },
    },
  })
  assert.ok(renderer.shadowMap.enabled)
  const sample = (w, h, spin, open, px = 0, py = 0, focus = -1, light = 0) => {
    const spread =
      product.kind === 'mouse'
        ? Math.min(
            w * (w / innerHeight < 0.8 ? 0.82 : 0.45),
            innerHeight * (w / innerHeight < 0.8 ? 0.46 : 0.7),
          )
        : w / innerHeight < 0.8
          ? Math.min(0.88 * w, 0.64 * innerHeight)
          : Math.min(w * 0.64, 0.86 * innerHeight)
    const pts = model.render({ w, h, spin, open, px, py, spread, light, focus, compact: h < innerHeight })
    assert.equal(pts.length, layers.length)
    assert.ok(pts.flat().every(Number.isFinite))
    return pts
  }
  for (const [w, hh] of [
    [390, 844],
    [320, 568],
    [768, 1024],
    [1366, 768],
    [1308, 929],
    [1920, 1080],
    [844, 390],
    [1024, 768],
    [2560, 1080],
    [568, 320],
    [1080, 500],
    [740, 740],
  ]) {
    globalThis.innerHeight = hh
    const h = hh * (hh <= 530 && w > hh ? 0.61 : w <= 980 || w <= hh ? 0.71 : 1)
    const path = []
    for (let i = 0; i <= 20; i++) path.push(sample(w, h, Math.min(1, i / 10), i / 20))
    for (let i = 20; i >= 0; i--) assert.deepEqual(sample(w, h, Math.min(1, i / 10), i / 20), path[i])
    function checkBounds() {
      const bounds = new Box3()
      for (const part of parts)
        part.traverse((mesh) => {
          if (!mesh.isMesh) return
          if (mesh.isInstancedMesh) {
            if (!mesh.boundingBox) mesh.computeBoundingBox()
          } else if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
          const { min, max } = mesh.isInstancedMesh ? mesh.boundingBox : mesh.geometry.boundingBox
          for (const x of [min.x, max.x])
            for (const y of [min.y, max.y])
              for (const z of [min.z, max.z])
                bounds.expandByPoint(new Vector3(x, y, z).applyMatrix4(mesh.matrixWorld).project(camera))
        })
      const extent = Math.max(bounds.max.x, bounds.max.y, -bounds.min.x, -bounds.min.y)
      assert.ok(extent < 1, `Projected model bounds at ${w}x${hh}: ${extent}`)
    }
    for (const px of [-1, 0, 1])
      for (const py of [-1, 1]) {
        for (let i = 0; i <= 20; i++) {
          const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
          const isMouse = product.kind === 'mouse'
          const p = isMouse ? 0.105 + i * 0.0355 : 0.16 + i * 0.033
          sample(
            w,
            h,
            isMouse ? smooth((p - 0.105) / 0.315) : smooth((p - 0.16) / 0.32),
            isMouse ? smooth((p - 0.4) / 0.41) : smooth((p - 0.31) / 0.5),
            px,
            py,
          )
          checkBounds()
        }
        for (let focus = 0; focus < layers.length; focus++) {
          sample(w, h, 1, 1, px, py, focus, finishes.length - 1)
          checkBounds()
        }
      }
    if (product.kind === 'mouse') {
      const points = sample(w, h, 1, 1)
      const imported = parts.flatMap((group) =>
        group.children.filter((mesh) => mesh.name.includes(' | ')),
      )
      assert.equal(imported.length, { e1: 42, s1: 44, 'm2-nex': 38 }[product.slug])
      const shell = imported.find((mesh) => mesh.name.includes('Unibody'))
      const tyre = imported.find((mesh) => mesh.name.includes('ribbed grip'))
      const angle = tyre.rotation.x
      const dark = shell.material.color.r
      sample(w, h, 0, 0, 0, 0, -1, 1)
      assert.ok(shell.material.color.r > dark + 0.5)
      assert.notEqual(tyre.rotation.x, angle)
      assert.deepEqual(sample(w, h, 1, 1), points)
      for (const [index, [x, y]] of points.entries())
        assert.equal(model.pick(x / w, y / h), index, product.slug + ' ' + layers[index][0])
      assert.equal(parts.length, 8)
      assert.ok(parts.every((group) => group.children.length > 0))
      assert.equal(new Set(layers.map(([name]) => name)).size, 8)
    } else {
      assert.equal(parts[0].children.length, product.layout === '65%' ? 5 : 6)
      assert.ok(parts[0].children.every((row) => row.position.z === 0))
      sample(w, h, 1, 0.35)
      assert.ok(parts[0].children[0].position.z > parts[0].children.at(-1).position.z)
    }
    console.log(w + 'x' + hh, 'model fits, forward and reverse paths match')
  }
  console.log(product.fullName, 'verified')
}

import { createMouseModel } from './mouseModel'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// One unit is a single switch pitch. Heights are illustrative, not manufacturing data.
const smooth = (x) => ((x = Math.max(0, Math.min(1, x))), x * x * (3 - 2 * x))
const targetZ = [6.55, 4.73, 3.36, 1.63, 0.19, -1.07, -2.43, -3.9, -5.64, 4.18]
const closed = [0.25, -0.13, -0.31, -0.45, -0.56, -0.64, -0.71, -0.83, -1, -0.31]
function shape(x, y, w, h, r = 0.06, path = new T.Shape()) {
  let a = x - w / 2,
    b = y - h / 2
  path.moveTo(a + r, b)
  path.lineTo(a + w - r, b)
  path.quadraticCurveTo(a + w, b, a + w, b + r)
  path.lineTo(a + w, b + h - r)
  path.quadraticCurveTo(a + w, b + h, a + w - r, b + h)
  path.lineTo(a + r, b + h)
  path.quadraticCurveTo(a, b + h, a, b + h - r)
  path.lineTo(a, b + r)
  path.quadraticCurveTo(a, b, a + r, b)
  return path
}
function extrude(outline, depth, edge = 0.015) {
  return new T.ExtrudeGeometry(outline, {
    depth,
    steps: 1,
    curveSegments: 4,
    bevelEnabled: !!edge,
    bevelSegments: 2,
    bevelSize: edge,
    bevelThickness: edge,
  })
}
const hole = (s, x, y, w, h, r = 0.025) => s.holes.push(shape(x, y, w, h, r, new T.Path()))
function keycaps(row, pitch, [left, topEdge, photoWidth, photoHeight]) {
  const shapes = row.map(({ x, y, w, h, u, v }) => {
    const width = w / pitch - 0.048,
      height = h / pitch - 0.048
    const geom = new RoundedBoxGeometry(width, height, 0.42, 2, 0.055)
    const pos = geom.attributes.position,
      uv = geom.attributes.uv
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i),
        py = pos.getY(i),
        pz = pos.getZ(i)
      const top = (pz + 0.21) / 0.42
      pos.setXYZ(i, u + px * (1 - (0.11 * top) / width), v + py * (1 - 0.145 * top) + top * 0.04, pz)
      uv.setXY(
        i,
        (x + w / 2 + (px / width) * (w - 4) - left) / photoWidth,
        1 - (y + h / 2 - (py / height) * (h - 4) - topEdge) / photoHeight,
      )
    }
    geom.computeVertexNormals()
    return geom
  })
  const all = mergeGeometries(shapes)
  shapes.forEach((g) => g.dispose())
  return all
}
export function createModel(canvas, invalidate, product, settings = {}) {
  if (product.kind === 'mouse') return createMouseModel(canvas, invalidate, product, settings)
  const {
    data: { keys, finishes },
    geometry: { pitch, firstRow, separateEncoder: knob, compactFit, rowCount = 6, offsetArrows },
  } = product
  const fiveRows = rowCount === 5
  const W = 17.2,
    H = offsetArrows ? 6.35 : fiveRows ? 6.07 : 7.48
  const knobX = offsetArrows ? 7.76 : fiveRows ? 7.68 : 7.5,
    knobY = offsetArrows ? 2.17 : fiveRows ? 2.09 : 2.48
  const renderer =
    settings.renderer ??
    new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-12, 12, 12, -12, 0.1, 150)
  camera.position.z = 60
  const tilt = new T.Group(),
    body = new T.Group()
  scene.add(tilt)
  tilt.add(body)
  const layers = targetZ.map(() => {
    const l = new T.Group()
    body.add(l)
    return l
  })
  const paint = (color, roughness = 0.55, metalness = 0.15) =>
    new T.MeshStandardMaterial({ color, roughness, metalness })
  const shell = paint(0x27272a, 0.39, 0.07),
    edge = paint(0x353538, 0.33, 0.14),
    metal = paint(0xd9d8d3, 0.33, 0.46),
    black = paint(0x141417, 0.68, 0.02),
    gold = paint(0xf0b870, 0.3, 0.46)
  const load = settings.loader ?? new T.TextureLoader()
  const images = finishes.map(({ image, bounds }) => {
    const [x, y, w, h, size] = bounds
    const t = load.load(image, invalidate)
    t.offset.set(x / size, 1 - (y + h) / size)
    t.repeat.set(w / size, h / size)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    return t
  })
  const caps = paint(0xeeeeee, 0.63, 0.01)
  caps.map = images[0]
  function put(idx, geo, mat, x = 0, y = 0, z = 0) {
    const mesh = new T.Mesh(geo, mat)
    mesh.position.set(x, y, z)
    layers[idx].add(mesh)
    return mesh
  }
  const box = (l, w, h, d, r, mat, x = 0, y = 0, z = 0) =>
    put(l, new RoundedBoxGeometry(w, h, d, 2, r), mat, x, y, z)
  function many(l, geom, mat, items) {
    const mesh = new T.InstancedMesh(geom, mat, items.length),
      matrix = new T.Matrix4()
    items.forEach(([x, y, z], i) => mesh.setMatrixAt(i, matrix.makeTranslation(x, y, z)))
    layers[l].add(mesh)
  }
  const cyl = (r, d, seg = 24) => new T.CylinderGeometry(r, r, d, seg).rotateX(Math.PI / 2)
  // Split the keys by row for a short travelling wave as the caps lift.
  const rows = Array.from({ length: rowCount }, (_, i) =>
    put(
      0,
      keycaps(
        keys.filter((k) => Math.max(0, Math.round((k.y - firstRow) / pitch)) === i),
        pitch,
        product.data.keyBounds ?? finishes[0].bounds,
      ),
      caps,
    ),
  )
  const slots = keys.map((k) => [k.u, k.v, 0])
  const upper = paint(0xe4ded3, 0.35, 0.16),
    stem = paint(0xe88892, 0.3, 0.1)
  many(1, new RoundedBoxGeometry(0.72, 0.71, 0.27, 1, 0.045), upper, slots)
  many(
    1,
    new T.BoxGeometry(0.6, 0.59, 0.11),
    paint(0xcac8c2),
    slots.map(([x, y]) => [x, y, 0.165]),
  )
  for (const [w, h] of [
    [0.11, 0.355],
    [0.355, 0.11],
  ])
    many(
      1,
      new T.BoxGeometry(w, h, 0.18),
      stem,
      slots.map(([x, y]) => [x, y, 0.3]),
    )
  many(
    1,
    new T.BoxGeometry(0.52, 0.54, 0.12),
    black,
    slots.map(([x, y]) => [x, y, -0.18]),
  )
  many(
    1,
    cyl(0.026, 0.19, 8),
    gold,
    slots.flatMap(([x, y]) => [
      [x - 0.18, y, -0.3],
      [x + 0.18, y, -0.3],
    ]),
  )
  const frame = shape(0, 0, W, H, 0.15)
  const glow = offsetArrows ? new T.MeshBasicMaterial({ color: finishes[0].glow }) : null
  if (knob) {
    if (offsetArrows) {
      // Leave a slim bezel around the arrow cluster and indicator lights.
      const cut = new T.Path()
      cut.moveTo(-8.28, 2.58)
      for (const [x, y] of [
        [6.79, 2.58],
        [6.79, -0.49],
        [5.79, -0.49],
        [5.79, -1.5],
        [4.79, -1.5],
        [4.79, -2.51],
        [-8.28, -2.51],
      ])
        cut.lineTo(x, y)
      cut.closePath()
      frame.holes.push(cut)
      hole(frame, 7.75, 0.54, 1.06, 2.05)
      const arrows = new T.Path()
      arrows.moveTo(4.95, -1.64)
      for (const [x, y] of [
        [5.95, -1.64],
        [5.95, -0.64],
        [7.03, -0.64],
        [7.03, -1.64],
        [8.03, -1.64],
        [8.03, -2.7],
        [4.95, -2.7],
      ])
        arrows.lineTo(x, y)
      arrows.closePath()
      frame.holes.push(arrows)
      for (const y of [-0.85, -1.11, -1.37]) box(2, 0.51, 0.065, 0.02, 0.01, glow, 7.74, y, 0.54)
      for (const x of [-W / 2, W / 2]) box(8, 0.07, 4.9, 0.105, 0.025, glow, x, 0, -0.16)
    } else if (fiveRows) {
      // A stepped opening leaves the encoder above the Delete key.
      const cut = new T.Path()
      cut.moveTo(-8.05, 2.52)
      cut.lineTo(7.05, 2.52)
      cut.lineTo(7.05, 1.52)
      cut.lineTo(8.05, 1.52)
      cut.lineTo(8.05, -2.58)
      cut.lineTo(-8.05, -2.58)
      cut.closePath()
      frame.holes.push(cut)
      box(2, 0.48, 0.96, 0.5, 0.025, shell, 4.75, -2.05, 0.25)
    } else {
      hole(frame, -7.5, 2.48, 1.11, 1.11)
      for (const center of [-4.13, 0.24, 4.61]) hole(frame, center, 2.48, 4.1, 1.11)
      hole(frame, 0, -1.32, 16.14, 5.11)
    }
    frame.holes.push(new T.Path().absarc(knobX, knobY, 0.55, 0, 2 * Math.PI, true))
    put(2, extrude(frame, 0.5, 0.035), shell)
    if (!fiveRows) {
      box(2, 0.09, 0.84, 0.02, 0.01, metal, -6.56, 2.48, 0.54)
      box(2, 0.48, 0.96, 0.5, 0.025, shell, 4.75, -2.83, 0.25)
      box(2, 0.98, 0.96, 0.5, 0.025, shell, 7.5, -1.81, 0.25)
    }
    put(9, cyl(0.49, 0.59, 48), edge, knobX, knobY, 0.38)
    put(9, cyl(0.455, 0.04, 48), shell, knobX, knobY, 0.685)
    put(9, new T.TorusGeometry(0.455, 0.011, 6, 48), metal, knobX, knobY, 0.708)
    many(
      9,
      cyl(0.014, 0.5, 6),
      edge,
      Array.from({ length: 60 }, (_, i) => {
        const rad = (i * Math.PI) / 30
        return [knobX + 0.49 * Math.cos(rad), knobY + 0.49 * Math.sin(rad), 0.38]
      }),
    )
  } else {
    hole(frame, -1.625, 2.68, 13.39, 1.16)
    hole(frame, 0, -0.71, 16.63, 5.45)
    hole(frame, 5.98, 2.68, 1.63, 1.13)
    frame.holes.push(new T.Path().absarc(7.65, 2.68, 0.66, 0, 2 * Math.PI, true))
    put(2, extrude(frame, 0.5, 0.045), shell)
    box(2, 0.25, 4.05, 0.48, 0.03, shell, 6.94, -0.1, 0.25)
    box(9, 1.57, 1.05, 0.32, 0.06, black, 5.98, 2.68, 0.18)
    const display = new T.PlaneGeometry(1.42, 0.94)
    const uv = display.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.809 + uv.getX(i) * 0.083, 0.81 + uv.getY(i) * 0.13)
    put(9, display, new T.MeshBasicMaterial({ map: images[0] }), 5.98, 2.68, 0.355)
    put(2, cyl(0.62, 0.53, 48), edge, 7.65, 2.68, 0.38)
    put(2, cyl(0.549, 0.04, 48), shell, 7.65, 2.68, 0.664)
    put(2, new T.TorusGeometry(0.55, 0.009, 6, 48), metal, 7.65, 2.68, 0.688)
    many(
      2,
      cyl(0.017, 0.46, 6),
      shell,
      Array.from({ length: 60 }, (_, i) => {
        const rad = (i * Math.PI) / 30
        return [7.65 + 0.617 * Math.cos(rad), 2.68 + 0.617 * Math.sin(rad), 0.38]
      }),
    )
  }
  const footY = H / 2 - 0.54
  const feet = [
    [-7.72, footY],
    [7.72, footY],
    [-7.72, -footY],
    [7.72, -footY],
    [0, -footY],
    [0, footY],
  ]
  for (const [l, col, d, size] of [
    [3, 0xbebdb9, 0.12, 0.685],
    [4, 0x353539, 0.16, 0.77],
    [5, 0x787875, 0.047, 0.39],
    [7, 0x55565a, 0.16, 0],
  ]) {
    const outline = shape(0, 0, W - 0.46, H - 0.43, 0.12)
    if (size) for (const { u, v } of keys) hole(outline, u, v, size, size, 0)
    else
      for (const [x, y] of feet) outline.holes.push(new T.Path().absarc(x, y, 0.17, 0, Math.PI * 2, true))
    put(l, extrude(outline, d, 0), paint(col, l === 3 ? 0.39 : 0.89, l === 3 ? 0.08 : 0))
  }
  for (const y of [0.21 - H / 2, H / 2 - 0.21])
    for (const x of [-6, 0, 6]) box(3, 1.1, 0.23, 0.18, 0.05, upper, x, y, 0.05)
  box(6, 16.75, H - 0.46, 0.13, 0.06, paint(0x1c2928, 0.4, 0.14))
  const tracks = paint(0x486054, 0.46, 0.3)
  many(
    6,
    new T.BoxGeometry(0.022, 0.26, 0.008),
    tracks,
    slots.map(([x, y]) => [x + 0.23, y + 0.13, 0.067]),
  )
  many(
    6,
    new T.BoxGeometry(0.62, 0.022, 0.008),
    tracks,
    slots.map(([x, y]) => [x - 0.07, y + 0.26, 0.067]),
  )
  for (const d of [-1, 1]) {
    many(
      6,
      cyl(0.06, 0.014, 10),
      gold,
      slots.map(([x, y]) => [x + 0.23 * d, y, 0.072]),
    )
    many(
      6,
      cyl(0.038, 0.018, 10),
      black,
      slots.map(([x, y]) => [x + 0.23 * d, y, 0.074]),
    )
  }
  many(
    6,
    cyl(0.111, 0.015, 16),
    black,
    slots.map(([x, y]) => [x, y, 0.074]),
  )
  many(
    6,
    new T.BoxGeometry(0.21, 0.09, 0.05),
    metal,
    slots.map(([x, y]) => [x, y - 0.29, 0.085]),
  )
  for (const x of [-6.7, -4.2, 0, 4.2, 6.7]) box(6, 1.6, 0.045, 0.012, 0.003, black, x, 0.5 - H / 2, 0.07)
  box(8, W, H, 0.33, 0.15, shell, 0, 0, -0.16)
  const wall = shape(0, 0, W - 0.05, H - 0.05, 0.17)
  hole(wall, 0, 0, W - 0.39, H - 0.4, 0.1)
  put(8, extrude(wall, 0.44, 0.025), edge)
  many(
    8,
    cyl(0.135, 0.4),
    metal,
    feet.map(([x, y]) => [x, y, 0.2]),
  )
  many(
    8,
    cyl(0.082, 0.41),
    black,
    feet.map(([x, y]) => [x, y, 0.205]),
  )
  for (let i = 0; i < 7; i++) box(8, 0.115, H - 1.93, 0.12, 0.025, edge, (i - 3) * 2.4, 0, 0.06)
  scene.add(new T.HemisphereLight(0xfff9f1, 0xbdb6b1, 1.06))
  const key = new T.DirectionalLight(0xfff7ea, 2.28)
  key.position.set(-11, 16, 18)
  scene.add(key)
  if (renderer.shadowMap) {
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFShadowMap
    key.castShadow = true
    const size = canvas.clientWidth < 760 ? 512 : 1024
    key.shadow.mapSize.set(size, size)
    Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 8, far: 44 })
    key.shadow.camera.updateProjectionMatrix()
    Object.assign(key.shadow, { normalBias: 0.032, bias: -0.00024, radius: 2.4, intensity: 0.76 })
    body.traverse((o) => {
      if (!o.isMesh) return
      o.receiveShadow = true
      o.castShadow = o.geometry.attributes.position.count > 40 && o.material !== gold
    })
  }
  for (const [x, y, z, c, i] of [
    [8, -5, 4, 0xffede0, 0.6],
    [7, 6, -9, 0xddeaff, 2.15],
    [-12, -3, -5, 0xffefe3, 1.18],
  ]) {
    const l = new T.DirectionalLight(c, i)
    l.position.set(x, y, z)
    scene.add(l)
  }
  let oldW = 0,
    oldH = 0,
    lastFinish
  const marker = new T.Vector3(),
    ray = new T.Raycaster()
  const anchors = [
    [-7.65, -2.76, 0.2],
    [7.72, 1.32, 0.23],
    [-8.52, -3.45, 0.35],
    [8.15, 3.43, 0.08],
    [-8.24, -3.39, 0.11],
    [8.2, 3.4, 0.025],
    [-8.21, -3.38, 0.05],
    [8.22, 3.38, 0.08],
    [-8.46, -3.49, 0.19],
    knob ? [knobX, knobY, 0.7] : [6.5, 2.9, 0.32],
  ]
  if (fiveRows) {
    const ctrl = keys.find((k) => k.label === 'Ctrl')
    anchors[0] = [ctrl.u, ctrl.v, 0.2]
    anchors[1] = [7.5, 1, 0.23]
    for (let i = 2; i < 9; i++) anchors[i][1] *= H / 7.48
  }
  const pointer = new T.Vector2()
  return {
    dispose() {
      const materials = new Set()
      body.traverse((node) => {
        if (!node.isMesh) return
        node.geometry.dispose()
        if (node.isInstancedMesh) node.dispose()
        materials.add(node.material)
      })
      materials.forEach((material) => material.dispose())
      images.forEach((texture) => texture.dispose())
      key.shadow.dispose()
      renderer.dispose()
    },
    pick(x, y) {
      pointer.set(x * 2 - 1, 1 - y * 2)
      ray.setFromCamera(pointer, camera)
      const hit = ray.intersectObjects(layers, true)[0]
      return hit ? layers.indexOf(hit.object.parent) : -1
    },
    render({
      w,
      h,
      spin,
      open,
      light,
      px,
      py,
      spread,
      focus = -1,
      lifts,
      compact = w <= 980 || w <= innerHeight,
    }) {
      if (w !== oldW || h !== oldH) {
        renderer.setPixelRatio(Math.min(devicePixelRatio, w < 760 ? 2 : 1.6))
        renderer.setSize(w, h, false)
        oldW = w
        oldH = h
      }
      if (lastFinish !== light) {
        if (glow) glow.color.set(finishes[light].glow)
        caps.map = images[light]
        shell.color.set(finishes[light].shell)
        edge.color.set(finishes[light].edge)
        lastFinish = light
      }
      const fit = Math.min((w * (compact ? compactFit : 0.625)) / 19, (h * 0.85) / 19.1)
      const scale = 1 / (((1 - spin) * spread) / W + spin * fit)
      camera.left = (-w * scale) / 2
      camera.right = (w * scale) / 2
      camera.bottom = (-h * scale) / 2
      camera.top = (h * scale) / 2
      camera.updateProjectionMatrix()
      tilt.rotation.x = -spin * 0.99 + py * 0.055 * spin
      tilt.rotation.y = px * 0.09 * spin
      body.rotation.z = (1 - spin) * 0.074 - spin * 0.55 + px * 0.023 * spin
      const gap = open
      rows.forEach((row, i) => {
        const wave = smooth((gap - 0.027 * i) / 0.48) - smooth((gap - 0.31 - 0.027 * i) / 0.51)
        row.position.z = wave * 0.46
      })
      layers.forEach((l, i) => {
        const a = smooth((gap - 0.16 * ((i === 9 ? 2 : i) / 8)) / 0.84)
        if (i === 9) {
          l.position.x = (knob ? 0.1 : 1.38) * a
          l.position.y = (knob ? 1.1 : 1.95) * a
        }
        l.position.z =
          closed[i] * (1 - a) + targetZ[i] * a + (lifts ? lifts[i] : focus === i ? 0.29 : 0) * a
      })
      renderer.render(scene, camera)
      return layers.map((l, i) => {
        marker.set(...anchors[i])
        if (i === 0) marker.z += rows.at(-1).position.z
        marker.applyMatrix4(l.matrixWorld).project(camera)
        return [((marker.x + 1) * w) / 2, ((1 - marker.y) * h) / 2]
      })
    },
  }
}

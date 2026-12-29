import { attachBlenderMouse } from './blenderMouse'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Local coordinates: +Y points to the cable, +Z points through the palm.
// Internal geometry is a visual explanation, not a manufacturing drawing.
const { PI, min, max } = Math
const mix = (a, b, t) => a + (b - a) * t
const step = (x, a, b) => {
  const t = min(1, max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const tau = PI * 2
const v3 = (...p) => new T.Vector3(...p)
export function createMouseModel(canvas, invalidate, product, settings = {}) {
  const renderer =
    settings.renderer ??
    new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.toneMapping = T.NeutralToneMapping
  renderer.toneMappingExposure = 0.95
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 120)
  camera.position.z = 55
  const tilt = new T.Group(),
    body = new T.Group()
  scene.add(tilt)
  tilt.add(body)
  const parts = product.data.layers.map(([name], i) => {
    const g = new T.Group()
    g.name = name
    g.userData.part = i
    body.add(g)
    return g
  })
  const e = product.slug === 'e1',
    s = product.slug === 's1'
  const paint = (color, roughness = 0.48, metalness = 0.08) =>
    new T.MeshStandardMaterial({ color, roughness, metalness, side: T.DoubleSide })
  const rubber = paint(0x101113, 0.62),
    black = paint(0x1d2024),
    graphite = paint(0x393c40, 0.36, 0.35),
    silver = paint(0xbbc3c9, 0.29, 0.68),
    gold = paint(0xe1ae59, 0.28, 0.56),
    ivory = paint(0xe4e5db)
  const pcb = paint(0x19443f, 0.49, 0.28),
    copper = paint(0x55877b, 0.45, 0.42),
    blue = paint(0x2375a7),
    amber = paint(0xf39c41),
    glass = paint(0x54889e, 0.14, 0.6)
  const accent = paint(0x86898e, 0.3, 0.35),
    red = paint(0xad2a22),
    battery = paint(0xb2b7bc, 0.42, 0.48)
  const add = (i, geo, mat, x = 0, y = 0, z = 0) => {
    const mesh = new T.Mesh(geo, mat)
    mesh.position.set(x, y, z)
    parts[i].add(mesh)
    return mesh
  }
  const box = (i, mat, x, y, z, w, d, h, r = 0.025) =>
    add(i, r ? new RoundedBoxGeometry(w, d, h, 2, r) : new T.BoxGeometry(w, d, h), mat, x, y, z)
  const disc = (i, mat, x, y, z, r, h, n = 32) =>
    add(i, new T.CylinderGeometry(r, r, h, n).rotateX(PI / 2), mat, x, y, z)
  const ring = (i, mat, x, y, z, r, t) => add(i, new T.TorusGeometry(r, t, 8, 40), mat, x, y, z)
  function cable(i, mat, path, r) {
    return add(
      i,
      new T.TubeGeometry(new T.CatmullRomCurve3(path.map((p) => v3(...p))), 24, r, 8, false),
      mat,
    )
  }
  const resources = new Set()
  const exterior = attachBlenderMouse(parts, product.slug, resources)
  const wheelY = exterior.center.y
  // An internal axle connects the Blender wheel and encoder in the exploded view.
  const hub = exterior.center
  const spokes = []
  disc(2, silver, 0, wheelY, hub.z, 0.075, 1.73).rotation.y = PI / 2
  disc(2, graphite, 0, wheelY, hub.z, 0.216, 0.69).rotation.y = PI / 2
  if (s)
    for (let i = 0; i < 3; i++) {
      const angle = (i * tau) / 3
      const spoke = box(
        2,
        graphite,
        0,
        wheelY + Math.cos(angle) * 0.55,
        hub.z + Math.sin(angle) * 0.55,
        0.14,
        0.84,
        0.107,
        0.04,
      )
      spoke.rotation.x = angle
      spokes.push({ mesh: spoke, angle })
      spoke.name = 'Spoke'
      spoke.castShadow = spoke.receiveShadow = true
    }
  // Battery pack, insulated ends, two leads and a two-pole connector.
  box(3, battery, 0, -2.65, 1.61, 3.05, 3.29, 0.78, 0.19)
  box(3, graphite, 0, -2.65, 1.98, 2.74, 2.99, 0.073, 0.055)
  for (const y of [-4.12, -1.18]) box(3, amber, 0, y, 1.62, 2.94, 0.265, 0.84, 0.082)
  for (let i = 0; i < 9; i++)
    box(3, silver, -0.95 + i * 0.106, -3.4, 2.024, i % 3 ? 0.04 : 0.077, 0.4, 0.009, 0)
  for (let i = 0; i < 4; i++)
    box(3, silver, -0.26, -1.87 - 0.16 * i, 2.024, i === 3 ? 1.0 : 1.68, 0.044, 0.009, 0)
  for (let i = 0; i < 2; i++)
    cable(
      3,
      i ? red : black,
      [
        [1.19 - i * 0.15, -1.19, 1.68],
        [1.41, -0.59, 1.43],
        [1.93, -0.66 - i * 0.2, 1.35],
        [2.02 - i * 0.14, -1.59, 1.18],
      ],
      0.055,
    )
  box(3, ivory, 1.94, -1.67, 1.15, 0.48, 0.43, 0.32)
  // Switches, encoder and molded plungers.
  for (const x of [-1.46, 1.46]) {
    box(4, black, x, 3.46, 1.09, 0.7, 1.87, 0.61, 0.05)
    box(4, blue, x, 3.46, 1.41, 0.714, 1.87, 0.22, 0.04)
    box(4, ivory, x, 3.82, 1.57, 0.33, 0.43, 0.2, 0.04)
    for (let i = 0; i < 3; i++) {
      disc(4, gold, x, 2.84 + i * 0.6, 0.736, 0.055, 0.34)
      box(4, graphite, x - 0.36, 2.86 + i * 0.61, 1.14, 0.028, 0.14, 0.37, 0)
    }
  }
  box(4, silver, 0.81, wheelY, 1.67, 0.245, 1.15, 1.64)
  disc(4, graphite, 0.81, wheelY, hub.z, 0.529, 0.32).rotation.y = PI / 2
  disc(4, amber, 0.81, wheelY, hub.z, 0.21, 0.35).rotation.y = PI / 2
  box(4, black, -0.733, wheelY, 1.39, 0.49, 0.79, 1.23)
  box(4, ivory, -0.733, wheelY, 2.08, 0.31, 0.48, 0.23)

  // Board perimeter, traces, contacts, IC packages and USB-C socket.
  const outline = new T.Shape()
  outline.moveTo(-1.56, 5.16)
  for (const [x, y] of [
    [1.56, 5.16],
    [2.37, 4.14],
    [2.37, -2.18],
    [1.72, -2.96],
    [-1.72, -2.96],
    [-2.37, -2.18],
    [-2.37, 4.14],
  ])
    outline.lineTo(x, y)
  outline.closePath()
  const bore = (shape, x, y, r) => shape.holes.push(new T.Path().absarc(x, y, r, 0, tau, true))
  for (const x of [-2, 2]) for (const y of [-1.85, 4.02]) bore(outline, x, y, 0.12)
  bore(outline, 0, 0.12, 0.56)
  const plate = (i, shape, z, d, mat) =>
    add(
      i,
      new T.ExtrudeGeometry(shape, {
        depth: d,
        bevelEnabled: true,
        bevelSegments: 2,
        bevelThickness: 0.022,
        bevelSize: 0.022,
      }),
      mat,
      0,
      0,
      z,
    )
  plate(5, outline, 0.61, 0.14, pcb)
  for (const x of [-2, 2]) for (const y of [-1.85, 4.02]) ring(5, gold, x, y, 0.77, 0.172, 0.038)
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const x = sign * (1.14 + j * 0.145)
      box(5, copper, x, 1.75 + j * 0.06, 0.777, 0.041, 3.75 - j * 0.11, 0.01, 0)
      box(5, copper, sign * (1.19 + j * 0.145), -0.43 + j * 0.12, 0.777, 0.42, 0.04, 0.01, 0).rotation.z =
        sign * -0.78
      disc(5, gold, x, 3.68, 0.79, 0.069, 0.016, 12)
      disc(5, gold, sign * (0.61 + j * 0.256), -2.32, 0.79, 0.073, 0.02, 12)
    }
    for (let j = 0; j < 11; j++) {
      const y = -1.24 + j * 0.285
      box(5, j % 3 ? silver : amber, sign * 2.09, y, 0.81, 0.254, 0.105, 0.078, 0)
      box(5, black, sign * 2.09, y, 0.82, 0.136, 0.117, 0.09, 0)
    }
  }
  for (const [x, y, d] of [
    [-0.23, 1.69, 1.05],
    [1.32, -0.73, 0.65],
    [-1.45, -1.03, 0.8],
  ]) {
    box(5, black, x, y, 0.883, d, d, 0.205, 0.056)
    for (let i = 0; i < 8; i++)
      for (const sign of [-1, 1]) {
        const p = (i / 7 - 0.5) * 0.78 * d
        box(5, silver, x + sign * (d / 2 + 0.053), y + p, 0.831, 0.179, 0.048, 0.12, 0)
        box(5, silver, x + p, y + sign * (d / 2 + 0.053), 0.831, 0.048, 0.179, 0.12, 0)
      }
    disc(5, accent, x - d * 0.32, y + d * 0.32, 1, 0.054, 0.014, 12)
  }
  box(5, silver, 0, 5.26, 1.04, 1.22, 1.09, 0.59, 0.15)
  box(5, rubber, 0, 5.79, 1.04, 1.002, 0.068, 0.37, 0.033)
  box(5, accent, 0, 5.835, 1.04, 0.725, 0.043, 0.07)
  // Optical module and lens, centered on the aperture.
  box(6, black, 0, 0.12, 0.61, 1.5, 1.69, 0.56, 0.1)
  for (let j = 0; j < 7; j++)
    for (const sign of [-1, 1]) box(6, gold, sign * 0.78, -0.5 + j * 0.209, 0.62, 0.2, 0.089, 0.23, 0.01)
  disc(6, graphite, 0, 0.12, 0.88, 0.5, 0.115)
  ring(6, silver, 0, 0.12, 0.96, 0.416, 0.039)
  disc(6, glass, 0, 0.12, 0.96, 0.347, 0.1)
  disc(6, rubber, 0, 0.12, 1.015, 0.235, 0.032)
  disc(6, blue, 0, 0.12, 1.04, 0.123, 0.046)
  disc(6, glass, 0, 0.12, 0.23, 0.52, 0.25)
  // Interior bosses and tracks on the top of the Blender base.
  for (const sign of [-1, 1]) {
    for (const y of [-3.79, 1.54]) {
      disc(7, graphite, sign * 1.83, y, 0.501, 0.214, 0.39)
      disc(7, rubber, sign * 1.83, y, 0.701, 0.118, 0.015)
    }
    box(7, graphite, sign * 2.13, -0.28, 0.437, 0.084, 4.3, 0.118)
  }
  ring(7, accent, 0, 0.12, 0.413, 0.579, 0.045)
  // Batch each material within its moving assembly, keeping layer picking intact.
  for (const part of parts) {
    const batches = new Map()
    for (const child of [...part.children]) {
      if (child.name) continue
      child.updateMatrix()
      const geom = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry
      geom.deleteAttribute('uv')
      geom.applyMatrix4(child.matrix)
      const list = batches.get(child.material) ?? []
      list.push(geom)
      batches.set(child.material, list)
      if (geom !== child.geometry) child.geometry.dispose()
      part.remove(child)
    }
    for (const [mat, geos] of batches) {
      const merged = mergeGeometries(geos)
      geos.forEach((g) => g.dispose())
      const mesh = new T.Mesh(merged, mat)
      mesh.castShadow = mesh.receiveShadow = true
      part.add(mesh)
      resources.add(mat)
    }
  }
  scene.add(new T.HemisphereLight(0xfff9f3, 0xc6c8cf, 1.49))
  const key = new T.DirectionalLight(0xfff9ef, 2.05)
  key.position.set(-10, 12, 18)
  scene.add(key)
  key.castShadow = true
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  key.shadow.mapSize.setScalar(canvas.clientWidth < 740 ? 512 : 1024)
  Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 5, far: 46 })
  key.shadow.camera.updateProjectionMatrix()
  Object.assign(key.shadow, { normalBias: 0.026, bias: -0.00023, intensity: 0.65 })
  for (const [x, y, z, col, energy] of [
    [8, 10, -6, 0xd8eaff, 2.63],
    [13, -3, 8, 0xfff5e9, 1.16],
    [-7, -6, 4, 0xd5e4ff, 0.75],
  ]) {
    const lamp = new T.DirectionalLight(col, energy)
    lamp.position.set(x, y, z)
    scene.add(lamp)
  }
  // Sample the exported surfaces once, before applying any exploded transforms.
  body.updateMatrixWorld(true)
  const surface = (layer, x, y) =>
    new T.Raycaster(v3(x, y, 10), v3(0, 0, -1)).intersectObjects(parts[layer].children)[0].point.toArray()
  const fill = new T.DirectionalLight(0xf5f7ff, 0)
  fill.position.set(-1, 2, 12)
  scene.add(fill)
  const markers = [
    surface(0, -1.47, 3.61),
    surface(1, -0.78, -3.34),
    surface(2, -0.19, wheelY + 0.14),
    [-0.55, -3.57, 1.99],
    [-1.51, 4.32, 1.46],
    [-0.79, -2.41, 0.78],
    [0, 0.12, 1.08],
    surface(7, -0.46, -4.05),
  ]
  const buttonShift = v3(-0.18, 0, 0.19)
  const separation = [6.87, 5.71, 2.81, 1.93, 0.38, -1.31, -3.45, -5.67]
  const ray = new T.Raycaster(),
    pointer = new T.Vector2(),
    marker = v3()
  let lastWidth, lastHeight
  return {
    dispose() {
      for (const part of parts) for (const mesh of part.children) mesh.geometry.dispose()
      resources.forEach((m) => m.dispose())
      key.shadow.dispose()
      renderer.dispose?.()
    },
    pick(x, y) {
      ray.setFromCamera(pointer.set(2 * x - 1, 1 - 2 * y), camera)
      return ray.intersectObjects(parts, true)[0]?.object.parent.userData.part ?? -1
    },
    render({
      w,
      h,
      spin,
      open,
      light = 0,
      px = 0,
      py = 0,
      spread,
      compact,
      lifts,
      focus = -1,
      intro = 0,
    }) {
      if (w !== lastWidth || h !== lastHeight) {
        renderer.setPixelRatio(min(globalThis.devicePixelRatio || 1, w < 760 ? 2 : 1.6))
        renderer.setSize(w, h, false)
        lastWidth = w
        lastHeight = h
      }
      exterior.animate(spin, open, light)
      fill.intensity = light === 0 ? 1.47 : 0.14
      const reach = mix(
        min(h / 14.95, (spread * (e ? 0.779 : s ? 0.759 : 0.823)) / 12),
        mix(
          min((w * (compact ? 0.86 : 0.65)) / 14.8, h / 15.6),
          min((w * (compact ? 0.86 : 0.57)) / 14.8, (h * 0.824) / 19.64),
          step(open, 0, 0.8),
        ),
        spin,
      )
      camera.left = -w / 2 / reach
      camera.right = -camera.left
      camera.top = h / 2 / reach
      camera.bottom = -camera.top
      camera.updateProjectionMatrix()
      tilt.rotation.x = spin * (-1.17 + 0.064 * py) + intro * (-0.28 + 0.12 * py)
      tilt.rotation.y = px * 0.095 * spin + intro * (0.41 + 0.16 * px)
      body.rotation.z = mix(-0.14 - intro * (0.24 + 0.09 * px), 1.85 + 0.088 * px, spin)
      body.position.z = -1.91 - 0.51 * open
      parts.forEach((part, i) => {
        if (i >= 3 && i <= 6) part.visible = open > 0.103
        const a = step(open, 0.025 * i, 0.81 + i * 0.025)
        const lift = lifts?.[i] ?? (focus === i ? 0.31 : 0)
        part.position.z = separation[i] * a + lift * a
        part.position.y = [1.29, -0.79, 2.47, -1.46, 0.68, 0, 0.78, 0][i] * a
        part.rotation.x = (i === 0 ? 0.058 : i === 1 ? -0.035 : 0) * a
      })
      for (const { mesh: m, angle: a } of spokes) {
        m.rotation.x = a + spin * 2.8 + open * 3.6
        m.position.set(0, wheelY + Math.cos(m.rotation.x) * 0.55, hub.z + Math.sin(m.rotation.x) * 0.55)
      }
      renderer.render(scene, camera)
      return parts.map((part, i) => {
        marker
          .set(...markers[i])
          .addScaledVector(buttonShift, i === 0 ? open : 0)
          .applyMatrix4(part.matrixWorld)
          .project(camera)
        return [((marker.x + 1) * w) / 2, ((1 - marker.y) * h) / 2]
      })
    },
  }
}

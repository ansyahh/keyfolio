import * as T from 'three'
import { inflateSync } from 'three/examples/jsm/libs/fflate.module.js'
import assets from 'noir:mice'

// Only decode the active product. The technical view uses cm, +Y forward and +Z up.
export function attachBlenderMouse(parts, slug, resources) {
  const { bytes, nodes } = assets[slug]
  const binary = atob(bytes)
  const compressed = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) compressed[i] = binary.charCodeAt(i)
  const raw = inflateSync(compressed)
  const paints = new Map()
  let lastFinish = -1
  const buttons = []
  const wheel = []
  const center = new T.Vector3()
  for (const item of nodes) {
    const { name, layer, translation, positions, normals, indices, finishes } = item
    const geometry = new T.BufferGeometry()
    // Copy positions and normals as GLB accessors can be shared across meshes.
    for (const [attr, stream] of [
      ['position', positions],
      ['normal', normals],
    ]) {
      const v = new Float32Array(raw.buffer, raw.byteOffset + stream[0], stream[1])
      geometry.setAttribute(attr, new T.Float32BufferAttribute(v, 3))
    }
    geometry.setIndex(
      new T.BufferAttribute(new Uint16Array(raw.buffer, raw.byteOffset + indices[0], indices[1]), 1),
    )
    geometry.rotateX(Math.PI / 2).scale(100, 100, 100)
    const pivot = new T.Vector3(translation[0], -translation[2], translation[1]).multiplyScalar(100)
    const key = JSON.stringify(finishes)
    if (!paints.has(key)) {
      const mat = new T.MeshStandardMaterial({ side: T.DoubleSide })
      resources.add(mat)
      paints.set(key, { mat, finishes })
    }
    const mesh = new T.Mesh(geometry, paints.get(key).mat)
    mesh.name = name
    mesh.position.copy(pivot)
    mesh.castShadow = mesh.receiveShadow = true
    parts[layer].add(mesh)
    if (layer === 0)
      buttons.push({
        mesh,
        position: pivot,
        side: Math.sign(pivot.x) || (name.includes('Left') ? -1 : 1),
      })
    if (layer === 2) {
      wheel.push(mesh)
      center.copy(pivot)
    }
  }
  return {
    center,
    animate(turn, open, finish) {
      for (const { mesh, position, side } of buttons) {
        mesh.position.x = position.x + side * 0.18 * open
        mesh.position.z = position.z + (0.32 + 0.13 * side) * open
      }
      for (const obj of wheel) obj.rotation.x = turn * 2.8 + open * 3.6
      if (finish === lastFinish) return
      lastFinish = finish
      for (const { mat, finishes } of paints.values()) {
        const [r, g, b, rough, metal] = finishes[finish]
        mat.color.setRGB(r, g, b)
        mat.roughness = rough
        mat.metalness = metal
      }
    },
  }
}

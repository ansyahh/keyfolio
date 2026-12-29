import { readFileSync } from 'node:fs'
import { deflateRawSync } from 'node:zlib'
import assert from 'node:assert/strict'

// Build-time importer for the six untextured, unskinned Blender exports.
// Each pair shares vertex/index data. Inline the binary only once per mouse.
function unpack(path) {
  const file = readFileSync(path)
  assert.equal(file.toString('ascii', 0, 4), 'glTF')
  assert.equal(file.readUInt32LE(4), 2)
  const end = 20 + file.readUInt32LE(12)
  const doc = JSON.parse(file.toString('utf8', 20, end))
  const binary = file.subarray(end + 8)
  function stream(index, type, kind) {
    const a = doc.accessors[index],
      view = doc.bufferViews[a.bufferView]
    assert(!a.sparse && !view.byteStride && a.componentType === type && a.type === kind)
    return [(a.byteOffset || 0) + (view.byteOffset || 0), a.count * (kind === 'VEC3' ? 3 : 1)]
  }
  const nodes = []
  for (const node of doc.nodes) {
    assert(!node.rotation && !node.scale)
    if (node.mesh == null) {
      assert(!node.translation)
      continue
    }
    const primitives = doc.meshes[node.mesh].primitives
    assert.equal(primitives.length, 1)
    const { attributes, indices, material } = primitives[0]
    const name = node.name.replace(/ \[(?:Black|White)\]$/, '')
    const n = Number(name.match(/\| (\d+)/)[1])
    // Layer indices match the callouts in src/products/mice.js
    const layer = [null, 1, 7, 7, 0, 0, 1, 1, 1, 2, 1, 1, 1, 1, 7, 7, 7, 7, 7, 7][n]
    assert(Number.isInteger(layer), name)
    const {
      baseColorFactor,
      roughnessFactor = 1,
      metallicFactor = 1,
    } = doc.materials[material].pbrMetallicRoughness
    nodes.push({
      name,
      layer,
      translation: node.translation || [0, 0, 0],
      positions: stream(attributes.POSITION, 5126, 'VEC3'),
      normals: stream(attributes.NORMAL, 5126, 'VEC3'),
      indices: stream(indices, 5123, 'SCALAR'),
      finish: [...baseColorFactor.slice(0, 3), roughnessFactor, metallicFactor],
    })
  }
  return { nodes, binary }
}
function pack(name) {
  const load = (color) => unpack('assets/models/NOIR-' + name + '-' + color + '.glb')
  const black = load('Black'),
    white = load('White')
  assert(black.binary.equals(white.binary), name + ' must have shared geometry')
  assert.equal(black.nodes.length, white.nodes.length)
  const nodes = black.nodes.map(({ finish, ...mesh }, i) => {
    const { finish: second, ...other } = white.nodes[i]
    assert.deepEqual(mesh, other)
    return { ...mesh, finishes: [finish, second] }
  })
  return { nodes, bytes: deflateRawSync(black.binary, { level: 9 }).toString('base64') }
}
export const mouseAssets = {
  name: 'noir-glb',
  setup(build) {
    build.onResolve({ filter: /^noir:mice$/ }, () => ({ path: 'models', namespace: 'noir' }))
    build.onLoad({ filter: /.*/, namespace: 'noir' }, () => ({
      loader: 'json',
      contents: JSON.stringify(
        Object.fromEntries(['E1', 'S1', 'M2-NEX'].map((name) => [name.toLowerCase(), pack(name)])),
      ),
    }))
  },
}

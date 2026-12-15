import { writeFile } from 'node:fs/promises'
import {
  ExtrudeGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  MeshStandardMaterial, PlaneGeometry, Shape, TorusGeometry,
} from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

// The exporter uses FileReader to assemble binary chunks in the browser.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer()
    this.onloadend?.()
  }
}

function surface(name, color, roughness, metalness = 0) {
  return new MeshStandardMaterial({ name, color, roughness, metalness })
}

function satinPlastic(name, color) {
  return new MeshPhysicalMaterial({ name, color, ior: 1.48, roughness: 0.46, clearcoat: 0.28, clearcoatRoughness: 0.3 })
}

// Models are in meters, with the front facing +Z. Corner sizes are independent of depth.
function roundedPanel(width, height, depth, corners, bevel) {
  const [tl, tr, br, bl] = typeof corners === 'number' ? Array(4).fill(corners) : corners
  const x = width / 2 - bevel
  const y = height / 2 - bevel
  const shape = new Shape()
  shape.moveTo(-x + bl, -y)
  shape.lineTo(x - br, -y)
  shape.quadraticCurveTo(x, -y, x, -y + br)
  shape.lineTo(x, y - tr)
  shape.quadraticCurveTo(x, y, x - tr, y)
  shape.lineTo(-x + tl, y)
  shape.quadraticCurveTo(-x, y, -x, y - tl)
  shape.lineTo(-x, -y + bl)
  shape.quadraticCurveTo(-x, -y, -x + bl, -y)
  return new ExtrudeGeometry(shape, {
    depth: depth - 2 * bevel, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: width >= 0.028 ? 5 : 3,
    curveSegments: width >= 0.18 ? 18 : width >= 0.028 ? 14 : 9,
    steps: 1,
  }).translate(0, 0, bevel - depth / 2)
}

function part(group, geometry, material, [x, y, z], [rx, ry, rz] = [0, 0, 0]) {
  const mesh = new Mesh(geometry, material)
  mesh.position.set(x, y, z)
  mesh.rotation.set(rx, ry, rz)
  group.add(mesh)
  return mesh
}

function panel(group, material, at, size, corners, bevel, rotation) {
  return part(group, roundedPanel(...size, corners, bevel), material, at, rotation)
}

function disc(group, material, at, radius, depth, top = radius) {
  return part(group, new CylinderGeometry(top, radius, depth, radius >= 0.007 ? 56 : 32), material, at, [Math.PI / 2, 0, 0])
}

function monitor() {
  const model = new Group()
  model.name = 'AllInOne'
  const aluminum = new MeshPhysicalMaterial({
    name: 'Satin aluminum', color: '#dbd5c9', roughness: 0.39, metalness: 0.33, clearcoat: 0.25, clearcoatRoughness: 0.34,
  })
  const rear = surface('Warm gray alloy', '#bab6ae', 0.46, 0.35)
  const rubber = surface('Dark joints', '#292827', 0.7)
  const bezel = surface('Graphite display surround', '#202226', 0.42)
  const lens = new MeshPhysicalMaterial({ name: 'Camera lens', color: '#34434a', roughness: 0.16, ior: 1.52, clearcoat: 0.63, clearcoatRoughness: 0.19 })
  const trim = surface('Beveled metal trim', '#e9e4d9', 0.31, 0.43)
  const indicator = new MeshPhysicalMaterial({ name: 'Pilot light lens', color: '#e4cba4', roughness: 0.24, ior: 1.49, clearcoat: 0.7 })

  const stand = new Group()
  stand.name = 'MonitorStand'
  panel(stand, rubber, [0, 0.002, -0.059], [0.244, 0.225, 0.004], 0.014, 0.0008, [-Math.PI / 2, 0, 0])
  panel(stand, aluminum, [0, 0.009, -0.059], [0.26, 0.24, 0.012], 0.02, 0.003, [-Math.PI / 2, 0, 0])
  panel(stand, trim, [0, 0.014, -0.059], [0.254, 0.234, 0.003], 0.018, 0.0009, [-Math.PI / 2, 0, 0])
  panel(stand, aluminum, [0, 0.128, -0.104], [0.097, 0.236, 0.015], 0.012, 0.003, [-0.22, 0, 0])
  panel(stand, trim, [0, 0.128, -0.0965], [0.083, 0.221, 0.0024], 0.009, 0.0008, [-0.22, 0, 0])
  panel(stand, rear, [0, 0.225, -0.086], [0.119, 0.069, 0.049], 0.014, 0.004)
  model.add(batchParts(stand))

  panel(model, rear, [0, 0.324, -0.036], [0.63, 0.374, 0.039], 0.018, 0.006)
  panel(model, aluminum, [0, 0.324, -0.003], [0.65, 0.39, 0.032], 0.016, 0.004)
  panel(model, trim, [0, 0.334, 0.012], [0.643, 0.365, 0.0034], 0.013, 0.0011)
  panel(model, aluminum, [0, 0.159, 0.0136], [0.638, 0.034, 0.002], 0.009, 0.0006)
  panel(model, bezel, [0, 0.347, 0.014], [0.635, 0.335, 0.004], 0.012, 0.0014)
  panel(model, rubber, [0, 0.3435, 0.0163], [0.626, 0.322, 0.0018], 0.003, 0.0004)
  disc(model, rubber, [0, 0.508, 0.0166], 0.0042, 0.0011)
  disc(model, lens, [0, 0.508, 0.0173], 0.0025, 0.0005)
  disc(model, lens, [0.009, 0.508, 0.0164], 0.0009, 0.0004)
  for (const y of [0.473, 0.466]) {
    for (let slot = -6; slot <= 6; slot += 1) {
      panel(model, rubber, [slot * 0.015, y, -0.056], [0.009, 0.0028, 0.0012], 0.0009, 0.0003)
    }
  }
  disc(model, rubber, [0.287, 0.153, 0.0148], 0.0023, 0.0012)
  disc(model, indicator, [0.287, 0.153, 0.0155], 0.0013, 0.00065)

  const display = new MeshBasicMaterial({ name: 'Course display', color: '#ffffff', toneMapped: false })
  part(model, new PlaneGeometry(0.621, 0.317), display, [0, 0.3435, 0.0175]).name = 'CourseDisplay'
  return model
}

const buttonLayout = [
  [0, 0.0081], [0.0081, 0], [0, -0.0081], [-0.0081, 0],
]

const buttonMarks = [
  [[-1, 1, 1, -1], [-1, -1, 1, 1]],
  [[-1, -1, 0, 1], [0, 1, 1, -1], [-0.6, -0.2, 0.6, -0.2]],
  [
    [-1, -1, -1, 1], [-1, 1, 0.3, 1], [0.3, 1, 0.9, 0.45], [0.9, 0.45, -1, 0],
    [-1, 0, 0.95, -0.45], [0.95, -0.45, 0.3, -1], [0.3, -1, -1, -1],
  ],
  [[-1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 0, -1]],
]

function markButton(group, material, x, y, segments) {
  const scale = 0.00105
  for (const [x1, y1, x2, y2] of segments) {
    const dx = x2 - x1
    const dy = y2 - y1
    part(group, new PlaneGeometry(Math.hypot(dx, dy) * scale, 0.00024), material,
      [x + (x1 + x2) * scale / 2, y + (y1 + y2) * scale / 2, 0.01165], [0, 0, Math.atan2(dy, dx)])
  }
}

function handheld() {
  const model = new Group()
  model.name = 'Handheld'
  const body = surface('Graphite console', '#26282a', 0.44)
  const seam = surface('Housing seams', '#151719', 0.51)
  const bezel = surface('Satin screen surround', '#191d21', 0.34)
  const trim = surface('Molded screen edge', '#353b40', 0.36)
  const rubber = surface('Thumbstick rubber', '#24262a', 0.76)
  const controls = surface('Molded buttons', '#303237', 0.42)
  const ink = surface('Button legends', '#bbb8af', 0.68)
  const glass = new MeshPhysicalMaterial({
    name: 'Unlit display glass', color: '#222a2e', ior: 1.52, roughness: 0.22, clearcoat: 0.7, clearcoatRoughness: 0.19,
  })

  panel(model, body, [0, 0, -0.0039], [0.172, 0.102, 0.0138], 0.006, 0.0018)
  panel(model, bezel, [0, 0, 0.0042], [0.171, 0.101, 0.0034], 0.006, 0.001)
  panel(model, trim, [0, 0.0001, 0.0059], [0.157, 0.0897, 0.0012], 0.0048, 0.00034)
  panel(model, seam, [0, 0.0001, 0.0061], [0.153, 0.0864, 0.0012], 0.004, 0.00035)
  panel(model, glass, [0, 0.0001, 0.0066], [0.151, 0.0849, 0.001], 0.0037, 0.00028)

  for (const side of [-1, 1]) {
    const left = side < 0
    const x = side * 0.1025
    const shell = left ? satinPlastic('Matte blue controller', '#399faf') : satinPlastic('Matte coral controller', '#d35648')
    const shellCorners = left ? [0.01, 0.002, 0.002, 0.01] : [0.002, 0.01, 0.01, 0.002]
    panel(model, shell, [x, 0, -0.0045], [0.034, 0.102, 0.0175], shellCorners, 0.0028)
    panel(model, seam, [x, 0, 0.0001], [0.034, 0.1015, 0.0011], shellCorners, 0.00035)
    panel(model, shell, [x, 0, 0.0041], [0.034, 0.102, 0.008], shellCorners, 0.0015)
    panel(model, seam, [side * 0.0858, 0, 0.0007], [0.0019, 0.096, 0.015], 0.0004, 0.00035)
    panel(model, controls, [x + side * 0.0014, 0.0501, -0.0032], [0.021, 0.0047, 0.011], 0.001, 0.0008)

    const stickY = left ? 0.0205 : -0.0175
    disc(model, seam, [x, stickY, 0.0088], 0.0094, 0.0019)
    disc(model, rubber, [x, stickY, 0.0115], 0.0057, 0.0048, 0.0065)
    disc(model, rubber, [x, stickY, 0.0149], 0.0084, 0.0028, 0.0073)
    part(model, new TorusGeometry(0.007, 0.00038, 12, 56), controls, [x, stickY, 0.01615])

    const buttonsY = left ? -0.0095 : 0.023
    buttonLayout.forEach(([dx, dy], index) => {
      disc(model, seam, [x + dx, buttonsY + dy, 0.0082], 0.0039, 0.0018)
      disc(model, controls, [x + dx, buttonsY + dy, 0.01025], 0.0031, 0.0026, 0.0028)
      if (!left) markButton(model, ink, x + dx, buttonsY + dy, buttonMarks[index])
    })

    panel(model, controls, [x - side * 0.007, 0.0418, 0.0085], [0.007, 0.0023, 0.0021], 0.0004, 0.00045)
    if (!left) panel(model, controls, [x - 0.007, 0.0418, 0.0085], [0.0023, 0.007, 0.0021], 0.0004, 0.00045)
    if (left) panel(model, controls, [x + 0.006, -0.034, 0.0088], [0.0062, 0.0062, 0.0021], 0.0012, 0.00045)
    else disc(model, controls, [x - 0.006, -0.034, 0.009], 0.004, 0.0023)
    disc(model, ink, [x - side * 0.006, -0.034, 0.0102], 0.00145, 0.0004)
  }

  for (let slot = -4; slot <= 4; slot += 1) {
    panel(model, seam, [slot * 0.0052, 0.0511, -0.0047], [0.0026, 0.0011, 0.006], 0.0004, 0.00024)
  }
  for (const side of [-1, 1]) {
    for (let slot = 0; slot < 5; slot += 1) {
      panel(model, seam, [side * (0.054 + slot * 0.0032), -0.0468, 0.006], [0.0016, 0.0025, 0.0005], 0.00048, 0.00021)
    }
  }
  panel(model, seam, [-0.064, 0.0511, -0.0035], [0.013, 0.0013, 0.0055], 0.001, 0.0003)
  panel(model, seam, [0, -0.0512, -0.002], [0.009, 0.0013, 0.004], 0.0008, 0.0003)
  return model
}

// Bake repeated details into one mesh per material to keep close-ups cheap to render.
function batchParts(model) {
  const byMaterial = new Map()
  for (const mesh of [...model.children]) {
    if (mesh.name) continue
    mesh.updateMatrix()
    const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry
    geometry.applyMatrix4(mesh.matrix)
    geometry.deleteAttribute('uv')
    if (!byMaterial.has(mesh.material)) byMaterial.set(mesh.material, [])
    byMaterial.get(mesh.material).push(geometry)
    model.remove(mesh)
  }
  for (const [material, geometries] of byMaterial) {
    const mesh = new Mesh(mergeVertices(mergeGeometries(geometries), 0.000001), material)
    mesh.name = material.name
    model.add(mesh)
  }
  return model
}

const exporter = new GLTFExporter()
const builds = [['monitor', monitor], ['switch', handheld]]
const requested = process.argv[2]
if (requested && !builds.some(([name]) => name === requested)) throw new Error(`Unknown model ${requested}`)
for (const [name, build] of builds.filter(([name]) => !requested || name === requested)) {
  const binary = await exporter.parseAsync(batchParts(build()), { binary: true })
  await writeFile(new URL(`../public/models/${name}.glb`, import.meta.url), Buffer.from(binary))
}

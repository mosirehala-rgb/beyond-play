import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'

// The desk exporter writes one tightly packed accessor per view, no embedded images.
// Keep the authoring files intact. Use INDICES to preserve even the order within a triangle.
const extension = 'EXT_meshopt_compression'
const padding = size => (4 - size % 4) % 4

function pack(input) {
  const end = 20 + input.readUInt32LE(12)
  const json = JSON.parse(input.subarray(20, end).toString())
  assert.equal(json.buffers.length, 1)
  assert.equal(json.accessors.length, json.bufferViews.length)
  const source = input.subarray(end + 8)
  const chunks = []
  let offset = 0
  for (const [i, view] of json.bufferViews.entries()) {
    const { count, bufferView, byteOffset = 0 } = json.accessors[i]
    assert.equal(bufferView, i)
    assert.equal(byteOffset, 0)
    const mode = view.target === 34963 ? 'INDICES' : 'ATTRIBUTES'
    const stride = view.byteLength / count
    const start = view.byteOffset ?? 0
    const original = source.subarray(start, start + view.byteLength)
    const encoded = MeshoptEncoder.encodeGltfBuffer(original, count, stride, mode, 0)
    const decoded = Buffer.alloc(view.byteLength)
    MeshoptDecoder.decodeGltfBuffer(decoded, count, stride, encoded, mode)
    assert.ok(original.equals(decoded), 'Mesh data changed in view ' + i)
    view.buffer = 1
    view.extensions = { [extension]: {
      buffer: 0, byteOffset: offset, byteLength: encoded.length, byteStride: stride, count, mode,
    } }
    const pad = padding(encoded.length)
    chunks.push(encoded, Buffer.alloc(pad))
    offset += encoded.length + pad
  }
  json.extensionsUsed.push(extension)
  json.extensionsRequired = [...(json.extensionsRequired ?? []), extension]
  json.buffers[0].extensions = { [extension]: { fallback: true } }
  json.buffers.unshift({ byteLength: offset })
  const text = Buffer.from(JSON.stringify(json))
  const length = text.length + padding(text.length)
  const header = Buffer.from(input.subarray(0, 20))
  header.writeUInt32LE(28 + length + offset, 8)
  header.writeUInt32LE(length, 12)
  const bin = Buffer.from(input.subarray(end, end + 8))
  bin.writeUInt32LE(offset)
  return Buffer.concat([header, text, Buffer.alloc(padding(text.length), 32), bin, ...chunks])
}

export async function packDeskModels(output) {
  await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready])
  for (const file of ['models/monitor.glb', 'models/switch.glb']) {
    const url = new URL(file, output)
    const original = await readFile(url)
    const packed = pack(original)
    console.log(file, original.length, '→', packed.length, 'bytes')
    await writeFile(url, packed)
  }
}

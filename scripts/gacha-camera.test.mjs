import assert from 'node:assert/strict'
import test from 'node:test'
import { Euler, Group, PerspectiveCamera, Quaternion, Vector3 } from 'three'
import { createServer } from 'vite'
import { gachaTiming as cue } from '../src/gacha/timeline.ts'

const vite = await createServer({
  configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
})
async function loadShots() {
  try {
    const { prizeCenter } = await vite.ssrLoadModule('/src/gacha/prizeMotion.ts')
    const { GACHA, fitFrame } = await vite.ssrLoadModule('/src/scene/shots.ts')
    const { PLACEMENT, U } = await vite.ssrLoadModule('/src/scene/desk/layout.ts')
    const { createShellTable, releasePair, readShell, tossHalf } = await vite.ssrLoadModule('/src/gacha/shellPile.ts')
    // Resolve the dynamic physics import before closing the Vite module loader.
    const table = await createShellTable()
    table.dispose()
    return { createShellTable, releasePair, readShell, tossHalf, prizeCenter, GACHA, fitFrame, origin: new Vector3(...PLACEMENT.gacha), U }
  } finally {
    await vite.close()
  }
}
const { createShellTable, releasePair, readShell, tossHalf, prizeCenter, GACHA, fitFrame, origin, U } = await loadShots()

function setup(width, height) {
  const camera = new PerspectiveCamera(GACHA.fov, width / height, 0.16, 60)
  camera.position.copy(fitFrame(GACHA, width, height))
  const center = new Vector3(...GACHA.target)
  camera.lookAt(center)
  camera.updateMatrixWorld()
  const depth = camera.position.distanceTo(center) - 0.52
  const target = camera.getWorldDirection(new Vector3()).multiplyScalar(depth).add(camera.position).sub(origin).divideScalar(U)
  return { camera, target, depth }
}

test('固定机位下扭蛋升到画面中心，开壳前保持居中', () => {
  const { camera, target } = setup(1679, 901)
  for (const t of [cue.closeUp, cue.open]) {
    const p = prizeCenter(new Vector3(), t, target).multiplyScalar(U).add(origin).project(camera)
    assert.ok(Math.abs(p.x) < 1e-6 && Math.abs(p.y) < 1e-6)
  }
})

test('固定全景下从出球到开壳前，整个扭蛋在画面内', () => {
  const point = new Vector3()
  for (const aspect of [4 / 3, 16 / 9, 21 / 9]) {
    const { camera, target, depth } = setup(900 * aspect, 900)
    const finalRadius = Math.tan(camera.fov * Math.PI / 360) * depth * 0.23
    for (let t = cue.release; t < cue.open; t += 1 / 60) {
      const ball = prizeCenter(new Vector3(), t, target).multiplyScalar(U).add(origin)
      const lift = Math.max(0, Math.min(1, (t - cue.lift) / (cue.closeUp - cue.lift)))
      const radius = 0.0275 * U + (finalRadius - 0.0275 * U) * lift * lift * (3 - 2 * lift)
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
        point.set(x, y, z).multiplyScalar(radius).add(ball).project(camera)
        assert.ok(Math.max(Math.abs(point.x), Math.abs(point.y), Math.abs(point.z)) < 1)
      }
    }
  }
})

test('开壳动画与物理落体交接时位置、尺寸、朝向连续', () => {
  const { camera, target } = setup(1679, 901)
  const prize = new Group()
  prize.position.copy(target)
  prize.quaternion.copy(camera.quaternion).multiply(new Quaternion().setFromEuler(new Euler(-0.14, 0.19, -0.26)))
  prize.scale.setScalar(2.7)
  const inverse = prize.quaternion.clone().invert()
  const half = new Group()
  prize.add(half)
  for (const shell of releasePair('red', 0)) {
    tossHalf(half, prize, shell, shell.at, inverse, new Quaternion())
    assert.ok(half.getWorldPosition(new Vector3()).distanceTo(shell.position) < 1e-6)
    assert.ok(half.getWorldQuaternion(new Quaternion()).angleTo(shell.rotation) < 1e-6)
    assert.ok(half.getWorldScale(new Vector3()).distanceTo(new Vector3(1, 1, 1)) < 1e-6)
  }
})

function seeded() {
  let seed = 32871
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32)
}

test('落桌和壳间碰撞分别发声，旧壳随碰撞移动，停稳后静音', async t => {
  const table = await createShellTable()
  t.after(() => table.dispose())
  const rounds = [], hits = []
  const random = seeded()
  const cameras = [4 / 3, 16 / 10, 16 / 9, 21 / 9].map(ratio => setup(900 * ratio, 900).camera)
  let moved = false, stacked = false, left = false, right = false
  for (let i = 0; i < 12; i++) {
    const start = i * 8
    const old = rounds.flat().map(s => s.position.clone())
    rounds.push(releasePair('red', start, random))
    for (let frame = 0; frame < 229; frame++) {
      const now = start + 2.7 + frame / 60
      table.advance(rounds, now, false, (kind, gain) => {
        assert.ok(now >= start + cue.lip && gain > 0 && gain <= 1)
        if (hits.length) assert.ok(now - hits.at(-1).now >= 0.043)
        hits.push({ kind, now })
      })
    }
    assert.equal(table.advance(rounds, start + 7, false, assert.fail), false)
    rounds.flat().forEach((shell, index) => {
      assert.ok(shell.body)
      readShell(shell)
      const p = shell.position
      if (old[index]?.distanceTo(p) > 0.01) moved = true
      if (p.y > 0.038) stacked = true
      if (p.x < -0.25) left = true
      if (p.x > 0.25) right = true
      assert.ok(p.y > -0.002)
      for (const camera of cameras) {
        const edge = p.clone().add(new Vector3(Math.sign(p.x) * 0.028, 0.028, 0.028)).multiplyScalar(U).add(origin).project(camera)
        assert.ok(Math.abs(edge.x) < 1)
      }
    })
  }
  assert.ok(left && right)
  assert.ok(moved && stacked)
  assert.ok(hits.some(h => h.kind === 'deskHit'))
  assert.ok(hits.some(h => h.kind === 'shellHit'))
})

test('减少动效直接显示散落结果，连续抽取不会重播碰撞音', async t => {
  const table = await createShellTable()
  t.after(() => table.dispose())
  const random = seeded(), rounds = []
  for (let i = 0; i < 4; i++) {
    rounds.push(releasePair('green', i, random))
    assert.equal(table.advance(rounds, i + cue.reducedReveal, true, assert.fail), false)
    assert.ok(rounds.flat().every(shell => shell.body))
  }
  assert.equal(new Set(rounds.flat().map(shell => shell.body.handle)).size, 8)
})

test('下一颗扭蛋沿原路线滚出时会推开留在前方的壳', async t => {
  const table = await createShellTable()
  t.after(() => table.dispose())
  const random = seeded()
  const rounds = [releasePair('red', 0, random)]
  const [piece] = rounds[0]
  piece.position.set(0.014, 0.03, 0.268)
  piece.velocity.set(0, 0, 0)
  piece.angular.set(0, 0, 0)
  piece.rotation.identity()
  table.advance(rounds, 7, false, assert.fail)
  readShell(piece)
  const resting = piece.position.clone()
  rounds.push(releasePair('blue', 8, random))
  const hits = []
  for (let i = 0; i < 90; i++) {
    table.advance(rounds, 8 + cue.lip + i / 60, false, kind => hits.push(kind))
  }
  readShell(piece)
  assert.ok(piece.position.distanceTo(resting) > 0.02)
  assert.ok(hits.includes('shellHit'))
})

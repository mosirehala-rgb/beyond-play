import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, MathUtils, NormalBlending, Vector3,
  type Group, type MeshBasicMaterial, type PerspectiveCamera, type ShaderMaterial } from 'three'
import type { Hoverable } from '../../route'
import { useReducedMotion } from '../../useReducedMotion'
import type { ShotMotion } from '../CameraRig'
import { DESK_TOP, DESK_WIDTH, PLACEMENT, PROJECTOR_LENS, SCREEN } from './layout'
import { paintProjection, usePaintedTexture, useTextTexture } from './textures'

const beamVertex = `
  uniform float uLift;
  uniform float uScreenZ;
  varying vec2 vBeamUV;
  varying float vWallGap;
  void main() {
    vBeamUV = uv;
    vec3 p = position;
    p.y += uLift * (1.0 - uv.y);
    vWallGap = p.z - uScreenZ;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const beamFragment = `
  varying vec2 vBeamUV;
  varying float vWallGap;
  uniform float uStrength;
  uniform float uOpacity;
  void main() {
    float across = smoothstep(0.0, 0.34, vBeamUV.x) * (1.0 - smoothstep(0.66, 1.0, vBeamUV.x));
    float along = smoothstep(0.0, 0.035, vBeamUV.y) * smoothstep(0.36, 0.65, vWallGap);
    vec3 tint = mix(vec3(1.0, 0.91, 0.66), vec3(1.0, 0.97, 0.83), vBeamUV.y);
    gl_FragColor = vec4(tint, across * along * uStrength * uOpacity);
    #include <colorspace_fragment>
  }
`

// 同一批点中，光束浮尘跟随镜头出光口，室内浮尘固定在世界坐标，不随投影仪升降。
const dustVertex = `
  uniform float uTime;
  uniform float uLength;
  uniform float uNear;
  uniform float uFar;
  uniform float uScale;
  attribute vec4 aSeed;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    bool room = aSeed.z < 0.0;
    vec3 p = position;
    float t = uTime * (0.18 + aSeed.y * 0.35);
    p.x += sin(t * 1.3 + aSeed.x * 6.283) * 0.06 + sin(t * 0.37 + aSeed.w * 6.283) * 0.05;
    p.y += sin(t * 0.9 + aSeed.w * 9.42) * 0.07;
    p.z += cos(t * 1.1 + aSeed.x * 3.1416) * 0.06;

    float along = clamp(p.y / uLength, 0.0, 1.0);
    float radius = mix(uNear, uFar, along);
    float inside = 1.0 - smoothstep(radius * 0.6, radius * 0.98, length(p.xz));
    float ends = smoothstep(0.03, 0.14, along) * (1.0 - smoothstep(0.88, 1.0, along));
    float scatter = 0.68 + 0.32 * sin(t * 2.6 + aSeed.x * 40.0);
    float window = 1.0 - smoothstep(0.15, 1.6, abs(p.x + 0.76 * p.y - 0.92));
    float lamp = 1.0 - smoothstep(0.08, 0.62, length(p - vec3(2.0, 1.94, 0.18)));
    vAlpha = room ? (0.12 + window * 0.8 + lamp * 1.12) * smoothstep(1.6, 1.74, p.y) : inside * ends;
    vAlpha *= scatter;
    vColor = room ? mix(vec3(1.0, 0.97, 0.87), vec3(1.0, 0.72, 0.32), lamp) : vec3(1.0, 0.86, 0.61);
    vec4 mv = (room ? viewMatrix : modelViewMatrix) * vec4(p, 1.0);
    gl_PointSize = clamp(abs(aSeed.z) * 0.009 * uScale / -mv.z, 1.4, 7.0);
    gl_Position = projectionMatrix * mv;
  }
`

const dustFragment = `
  varying float vAlpha;
  varying vec3 vColor;
  uniform float uStrength;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float soft = 1.0 - smoothstep(0.1, 0.5, d);
    gl_FragColor = vec4(vColor, soft * vAlpha * uStrength * 0.74);
    #include <colorspace_fragment>
  }
`

const BEAM_COUNT = 144
const DUST_COUNT = BEAM_COUNT + 440
const BEAM_NEAR = 0.034
const BEAM_FAR = 0.48
const BEAM_START = 0.027
const WELCOME_SCALE = 0.78
const WELCOME_DROP = SCREEN.height * 0.36

function randomSequence(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function Dust({ animate, length, strength }: { animate: boolean; length: number; strength: RefObject<number> }) {
  const reduced = useReducedMotion()
  const material = useRef<ShaderMaterial>(null)
  const invalidate = useThree((state) => state.invalidate)
  const size = useThree((state) => state.size)
  const camera = useThree((state) => state.camera) as PerspectiveCamera
  const gl = useThree((state) => state.gl)

  const { geometry, uniforms } = useMemo(() => {
    const random = randomSequence(2026)
    const positions = new Float32Array(DUST_COUNT * 3)
    const seeds = new Float32Array(DUST_COUNT * 4)
    for (let index = 0; index < DUST_COUNT; index += 1) {
      const along = 0.04 + random() * 0.92
      const radius = MathUtils.lerp(BEAM_NEAR, BEAM_FAR, along) * Math.sqrt(random()) * 0.9
      const angle = random() * Math.PI * 2
      positions[index * 3] = Math.cos(angle) * radius
      positions[index * 3 + 1] = along * length
      positions[index * 3 + 2] = Math.sin(angle) * radius
      seeds[index * 4] = random()
      seeds[index * 4 + 1] = random()
      seeds[index * 4 + 2] = 0.6 + random() * 1.6
      seeds[index * 4 + 3] = random()
      if (index >= BEAM_COUNT) {
        positions[index * 3] = (random() - 0.5) * DESK_WIDTH * 1.2
        positions[index * 3 + 1] = DESK_TOP + random() * 2.7
        positions[index * 3 + 2] = random() * 2.45 - 0.94
        seeds[index * 4 + 2] *= -0.85
      }
    }
    const buffer = new BufferGeometry()
    buffer.setAttribute('position', new BufferAttribute(positions, 3))
    buffer.setAttribute('aSeed', new BufferAttribute(seeds, 4))
    return {
      geometry: buffer,
      uniforms: {
        uTime: { value: 0 },
        uLength: { value: length },
        uNear: { value: BEAM_NEAR },
        uFar: { value: BEAM_FAR },
        uScale: { value: 800 },
        uStrength: { value: 0 },
      },
    }
  }, [length])

  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => {
    if (reduced || !animate) return
    const timer = window.setInterval(() => { if (!document.hidden) invalidate() }, 1000 / 24)
    return () => window.clearInterval(timer)
  }, [animate, invalidate, reduced])

  useFrame((_, dt) => {
    const shader = material.current
    if (!shader) return
    shader.uniforms.uStrength.value = strength.current
    if (!strength.current) return
    if (!reduced && animate) shader.uniforms.uTime.value += Math.min(dt, 0.06)
    shader.uniforms.uScale.value = size.height * gl.getPixelRatio() / (2 * Math.tan(MathUtils.degToRad(camera.fov / 2)))
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material} vertexShader={dustVertex} fragmentShader={dustFragment} uniforms={uniforms}
        transparent depthWrite={false} blending={AdditiveBlending}
      />
    </points>
  )
}

function paintGlow(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save()
  ctx.translate(width / 2, height / 2)
  ctx.scale(width / 2, height / 2)
  const gradient = ctx.createRadialGradient(0, 0, 0.21, 0, 0, 1)
  gradient.addColorStop(0, 'rgba(255, 237, 198, 0.52)')
  gradient.addColorStop(0.58, 'rgba(255, 232, 188, 0.19)')
  gradient.addColorStop(1, 'rgba(255, 231, 185, 0)')
  ctx.fillStyle = gradient
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}

function beamGeometry(lens: Vector3, target: Vector3, spread: number) {
  const forward = target.clone().sub(lens).normalize()
  // 沿光轴逐段展开，消除四棱锥侧面相交时落在文字上的硬边。
  const origin = lens.clone().addScaledVector(forward, BEAM_START)
  const points: number[] = []
  const uv: number[] = []
  const faces: number[] = []
  const center = new Vector3()
  const steps = 32
  for (let row = 0; row <= steps; row++) {
    const t = row / steps
    center.lerpVectors(origin, target, t)
    const halfWidth = MathUtils.lerp(0.028, SCREEN.width * spread / 2, t)
    points.push(center.x - halfWidth, center.y, center.z, center.x + halfWidth, center.y, center.z)
    uv.push(0, t, 1, t)
    const i = row * 2
    if (row > 0) faces.push(i - 2, i - 1, i, i, i - 1, i + 1)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2))
  geometry.setIndex(faces)
  return geometry
}

export function Projection({ wide, focus, stage }: { wide: boolean; focus: Hoverable | null; stage: RefObject<ShotMotion> }) {
  const projection = usePaintedTexture(paintProjection, 1024, 562)
  useTextTexture(projection, paintProjection, '欢迎来到游戏之外游戏设计与游戏化体验')
  const glow = usePaintedTexture(paintGlow, 512, 288)
  const reduced = useReducedMotion()
  const shaft = useRef<Group>(null)
  const plate = useRef<MeshBasicMaterial>(null)
  const welcome = useRef<MeshBasicMaterial>(null)
  const falloff = useRef<MeshBasicMaterial>(null)
  const screen = useRef<Group>(null)
  const shine = useRef<Group>(null)
  const beamMaterials = useRef<(ShaderMaterial | null)[]>([])
  const strength = useRef(0)
  const amount = useRef(!focus || focus === 'library' ? 1 : 0)
  const beam = useMemo(() => {
    const lens = new Vector3(...PLACEMENT.library).add(new Vector3(...PROJECTOR_LENS))
    const target = new Vector3(...SCREEN.center)
    target.y -= WELCOME_DROP
    const shells = [
      { spread: 0.93, opacity: 0.36, blending: NormalBlending },
      { spread: 0.56, opacity: 0.18, blending: AdditiveBlending },
    ]
    return {
      lens, target, axis: new Vector3(0, 1, 0), direction: new Vector3(),
      length: lens.distanceTo(target) - BEAM_START,
      shells: shells.map(({ spread, opacity, blending }) => ({
        geometry: beamGeometry(lens, target, spread),
        uniforms: { uLift: { value: 0 }, uScreenZ: { value: target.z }, uStrength: { value: 0 }, uOpacity: { value: opacity } },
        blending,
      })),
    }
  }, [])

  useEffect(() => () => beam.shells.forEach(({ geometry }) => geometry.dispose()), [beam])
  useFrame(({ scene, invalidate }, delta) => {
    const { from, progress, projection: shade } = stage.current
    const hold = from === 'landing' && progress < 0.32
    const goal = !focus || focus === 'library' || hold ? 1 : 0
    const dt = Math.min(delta, 0.05)
    const next = MathUtils.damp(amount.current, goal, 12, dt)
    amount.current = reduced || Math.abs(next - goal) < 0.008 ? goal : next
    const presence = amount.current
    const optical = wide ? 0 : presence * (1 - MathUtils.smoothstep(shade, 0.43, 0.96))
    const beamNext = MathUtils.damp(strength.current, optical, 15, dt)
    strength.current = reduced || Math.abs(beamNext - optical) < 0.012 ? optical : beamNext
    if (screen.current) {
      screen.current.visible = presence > 0
      // The small welcome projection expands into the reading surface during the library shot.
      screen.current.position.y = SCREEN.center[1] - WELCOME_DROP * (1 - shade)
      screen.current.scale.setScalar(MathUtils.lerp(WELCOME_SCALE, 1, shade))
    }
    if (shine.current) shine.current.visible = strength.current > 0
    if (welcome.current) {
      welcome.current.opacity = presence * (1 - MathUtils.smoothstep(shade, 0.12, 0.74))
      welcome.current.color.set(wide ? '#d6c9b2' : '#ffffff')
    }
    if (plate.current) plate.current.opacity = presence
    if (falloff.current) falloff.current.opacity = wide ? 0 : presence * MathUtils.lerp(0.34, 0.86, shade)
    if (presence !== goal || strength.current !== optical) invalidate()
    if (!shaft.current || strength.current === 0) return
    const projector = scene.getObjectByName('desk-devices')?.getObjectByName('library')
    const lift = (projector?.position.y ?? PLACEMENT.library[1]) - PLACEMENT.library[1]
    for (const material of beamMaterials.current) {
      if (!material) continue
      material.uniforms.uLift.value = lift
      material.uniforms.uStrength.value = strength.current
    }
    shaft.current.position.copy(beam.lens).addScaledVector(beam.axis, lift)
    beam.direction.copy(beam.target).sub(shaft.current.position)
    shaft.current.scale.y = (beam.direction.length() - BEAM_START) / beam.length
    beam.direction.normalize()
    shaft.current.position.addScaledVector(beam.direction, BEAM_START)
    shaft.current.quaternion.setFromUnitVectors(beam.axis, beam.direction)
  })

  return (
    <group name="projection">
      <group ref={screen} position={SCREEN.center}>
        <mesh position={[0, 0, -0.018]} renderOrder={1}>
          <planeGeometry args={[SCREEN.width * 1.55, SCREEN.height * 1.82]} />
          <meshBasicMaterial ref={falloff} map={glow} transparent opacity={0} depthWrite={false} toneMapped={false}
            blending={AdditiveBlending} />
        </mesh>
        <mesh position={[0, 0, -0.004]} renderOrder={2}>
          <planeGeometry args={[SCREEN.width, SCREEN.height]} />
          <meshBasicMaterial ref={plate} color="#f8ecd8" transparent depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh renderOrder={3}>
          <planeGeometry args={[SCREEN.width, SCREEN.height]} />
          <meshBasicMaterial ref={welcome} map={projection} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
      <group ref={shine} name="projector-beam">
        {beam.shells.map(({ geometry, uniforms, blending }, index) => <mesh key={index} geometry={geometry} renderOrder={4 + index}
          frustumCulled={false}>
          <shaderMaterial
            ref={(material) => { beamMaterials.current[index] = material }}
            vertexShader={beamVertex} fragmentShader={beamFragment} uniforms={uniforms}
            side={DoubleSide} transparent depthWrite={false} blending={blending}
          />
        </mesh>)}
        <group ref={shaft} scale={[1.22, 1, 1]}>
          <Dust animate={!wide && !focus} length={beam.length} strength={strength} />
        </group>
      </group>
    </group>
  )
}

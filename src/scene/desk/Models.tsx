import { useGLTF } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { Component, Suspense, useEffect, useLayoutEffect, useMemo, type ReactNode } from 'react'
import { Float32BufferAttribute, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, type Texture } from 'three'
import { sitePath } from '../../site'
import { HandheldControls } from './HandheldControls'
import { usePaintedTexture } from './textures'

// The rebuilt assets use meter units and front-facing +Z coordinates.
const monitorUrl = sitePath('models/monitor.glb?v=7')
const switchUrl = sitePath('models/switch.glb?v=4')

type ModelSlotProps = { fallback: ReactNode; children: ReactNode }

export class ModelSlot extends Component<ModelSlotProps, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    const { fallback, children } = this.props
    if (this.state.failed) return fallback
    return <Suspense fallback={fallback}>{children}</Suspense>
  }
}

// Roughness only. The aluminum brush follows the long axis of the display.
function paintFinish(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const image = ctx.createImageData(width, height)
  let seed = 97
  for (let y = 0; y < height; y++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const line = seed >>> 27
    for (let x = 0; x < width; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const value = 177 + line + (seed >>> 27)
      const offset = 4 * (y * width + x)
      image.data[offset] = image.data[offset + 1] = image.data[offset + 2] = value
      image.data[offset + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
}

function useModel(url: string, finish?: Texture) {
  const { scene: template } = useGLTF(url)
  const gl = useThree((state) => state.gl)
  const invalidate = useThree((state) => state.invalidate)

  // The exported meshes are batched per finish and have no UVs except the screen.
  // Keep the loader cache pristine when the room unmounts or the canvas recovers.
  const model = useMemo(() => {
    const scene = template.clone()
    const owned: { dispose: () => void }[] = []
    scene.traverse((node) => {
      if (!(node instanceof Mesh)) return
      if (node.name === 'CourseDisplay') {
        node.material = new MeshPhysicalMaterial({
          color: '#0b1016', emissive: '#ffffff', emissiveIntensity: 0.91, ior: 1.5,
          roughness: 0.2, specularIntensity: 0.46, toneMapped: false,
          polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
        })
        owned.push(node.material)
        return
      }
      node.castShadow = true
      node.receiveShadow = true
      if (!(node.material instanceof MeshStandardMaterial)) return
      const surface = node.material.clone()
      node.material = surface
      owned.push(surface)
      if (finish && (surface.name === 'Satin aluminum' || surface.name === 'Warm gray alloy')) {
        surface.metalness = 0.76
        surface.roughness = 0.49
        surface.roughnessMap = finish
        const geometry = node.geometry.clone()
        const positions = geometry.attributes.position
        const uv = new Float32Array(positions.count * 2)
        for (let i = 0; i < positions.count; i++) {
          uv[i * 2] = positions.getX(i) / 0.66 + 0.5
          uv[i * 2 + 1] = (positions.getY(i) - positions.getZ(i) + 0.07) / 0.69
        }
        geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
        node.geometry = geometry
        owned.push(geometry)
      } else if (surface.name === 'Beveled metal trim') {
        surface.metalness = 0.88
        surface.roughness = 0.24
      } else if (surface.name === 'Unlit display glass' && surface instanceof MeshPhysicalMaterial) {
        surface.roughness = 0.14
        surface.clearcoat = 0.56
        surface.clearcoatRoughness = 0.1
        surface.specularIntensity = 0.82
      } else if (surface.name === 'Pilot light lens') {
        surface.emissive.set('#ffc283')
        surface.emissiveIntensity = 0.52
      }
    })
    return { scene, owned }
  }, [template, finish])

  useEffect(() => {
    gl.shadowMap.needsUpdate = true
    invalidate()
    return () => model.owned.forEach((resource) => resource.dispose())
  }, [model, gl, invalidate])

  return model.scene
}

// 课程页面绘制到 GLB 内独立的显示面上，屏框与玻璃之间的缝隙由模型定义。
export function MonitorModel({ screen, focused }: { screen: Texture; focused: boolean }) {
  const finish = usePaintedTexture(paintFinish, 384, 512, false)
  const model = useModel(monitorUrl, finish)
  const invalidate = useThree((state) => state.invalidate)

  useLayoutEffect(() => {
    const stand = model.getObjectByName('MonitorStand')
    if (stand) stand.visible = !focused
    invalidate()
  }, [model, focused, invalidate])

  useLayoutEffect(() => {
    const panel = model.getObjectByName('CourseDisplay')
    if (!(panel instanceof Mesh) || !(panel.material instanceof MeshPhysicalMaterial)) return
    const material = panel.material
    material.emissiveMap = screen
    material.needsUpdate = true
    invalidate()
    return () => { material.emissiveMap = null; material.needsUpdate = true }
  }, [model, screen, invalidate])

  return <primitive object={model} position={[0, 0, -0.03]} />
}

export function SwitchModel({ focused }: { focused: boolean }) {
  const model = useModel(switchUrl)
  return <group><primitive object={model} /><HandheldControls model={model} enabled={focused} /></group>
}

useGLTF.preload(monitorUrl)
useGLTF.preload(switchUrl)

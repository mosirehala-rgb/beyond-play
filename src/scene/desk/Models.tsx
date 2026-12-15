import { useGLTF } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { Component, Suspense, useEffect, useLayoutEffect, type ReactNode } from 'react'
import { Mesh, MeshBasicMaterial, type Texture } from 'three'

// The rebuilt assets use meter units and front-facing +Z coordinates.
const monitorUrl = '/models/monitor.glb?v=5'
const switchUrl = '/models/switch.glb?v=4'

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

// GLB 以米为单位，外层统一换算。模型挂载后主动刷新需求驱动的画布和阴影贴图。

function useModel(url: string) {
  const { scene } = useGLTF(url)
  const gl = useThree((state) => state.gl)
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    scene.traverse((node) => {
      if (node instanceof Mesh && node.name !== 'CourseDisplay') {
        node.castShadow = true
        node.receiveShadow = true
      }
    })
    gl.shadowMap.needsUpdate = true
    invalidate()
  }, [scene, gl, invalidate])

  return scene
}

// 课程页面绘制到 GLB 内独立的显示面上，屏框与玻璃之间的缝隙由模型定义。
export function MonitorModel({ screen, focused }: { screen: Texture; focused: boolean }) {
  const model = useModel(monitorUrl)
  const invalidate = useThree((state) => state.invalidate)

  useLayoutEffect(() => {
    const stand = model.getObjectByName('MonitorStand')
    if (stand) stand.visible = !focused
    invalidate()
  }, [model, focused, invalidate])

  useEffect(() => {
    const panel = model.getObjectByName('CourseDisplay')
    if (!(panel instanceof Mesh) || !(panel.material instanceof MeshBasicMaterial)) return
    const material = panel.material
    material.map = screen
    material.toneMapped = false
    material.needsUpdate = true
    invalidate()
    return () => { material.map = null; material.needsUpdate = true }
  }, [model, screen, invalidate])

  return <primitive object={model} position={[0, 0, -0.03]} />
}

export function SwitchModel() {
  const model = useModel(switchUrl)
  return <primitive object={model} />
}

useGLTF.preload(monitorUrl)
useGLTF.preload(switchUrl)

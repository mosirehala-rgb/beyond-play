import { useFrame } from '@react-three/fiber'
import { useEffect, useRef, type RefObject } from 'react'
import { MathUtils, type Group, type Material, type Mesh } from 'three'

type Appearance = { opacity: number; transparent: boolean; depthWrite: boolean }

function restore(materials: Map<Material, Appearance>) {
  for (const [material, original] of materials) {
    if (material.transparent !== original.transparent) material.needsUpdate = true
    Object.assign(material, original)
  }
  materials.clear()
}

export function useSceneFade(group: RefObject<Group | null>, initial: boolean, visible: () => boolean, reduced: boolean) {
  const amount = useRef(initial ? 1 : 0)
  const originals = useRef(new Map<Material, Appearance>())
  useEffect(() => {
    const materials = originals.current
    return () => restore(materials)
  }, [])

  useFrame(({ gl, invalidate }, delta) => {
    const object = group.current
    if (!object) return
    const goal = visible() ? 1 : 0
    const next = MathUtils.damp(amount.current, goal, 12, Math.min(delta, 0.05))
    const fade = reduced || Math.abs(next - goal) < 0.022 ? goal : next
    const show = fade > 0
    if (object.visible !== show) {
      object.visible = show
      gl.shadowMap.needsUpdate = true
    }
    if (fade === amount.current) return
    amount.current = fade

    if (fade > 0 && fade < 1) {
      if (originals.current.size === 0) object.traverse((child) => {
        const mesh = child as Mesh
        if (!mesh.isMesh) return
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        for (const material of materials) {
          if (originals.current.has(material) || material.type === 'ShaderMaterial' || material.type === 'RawShaderMaterial') continue
          originals.current.set(material, { opacity: material.opacity, transparent: material.transparent, depthWrite: material.depthWrite })
          if (!material.transparent) material.needsUpdate = true
          material.transparent = true
          material.depthWrite = false
        }
      })
      for (const [material, original] of originals.current) material.opacity = original.opacity * fade
      invalidate()
    } else {
      restore(originals.current)
    }
  }, -0.75)
}

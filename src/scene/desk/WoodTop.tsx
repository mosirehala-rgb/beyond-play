import { useThree } from '@react-three/fiber'
import { useEffect, useMemo, useState } from 'react'
import { Color, SRGBColorSpace, TextureLoader, type MeshPhysicalMaterial, type Texture } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { sitePath } from '../../site'
import { paintWalnut, usePaintedTexture } from './textures'

const honey = new Color(2.92, 4.25, 4.85)
// 给深色纹路留出反射光的亮度范围，减少原片中接近纯黑的缝隙。
const stain: MeshPhysicalMaterial['onBeforeCompile'] = (shader) => {
  // 保留木纹的粗糙度变化，限制掠射角下的亮斑。
  shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>', `
    #include <roughnessmap_fragment>
    roughnessFactor = clamp(roughnessFactor * 0.82 + 0.15, 0.53, 0.86);
  `).replace('#include <map_fragment>', `
    #include <map_fragment>
    diffuseColor.rgb = diffuseColor.rgb * 0.74 + vec3(0.100, 0.041, 0.020);
  `)
}
const maps = ['diff_2k', 'nor_gl_1k', 'rough_1k']

export function WoodTop() {
  const fallback = usePaintedTexture(paintWalnut, 768, 308)
  const [wood, setWood] = useState<Texture[]>()
  const { gl, invalidate } = useThree()
  const geometry = useMemo(() => {
    const board = new RoundedBoxGeometry(2.4, 0.034, 0.96, 6, 0.008)
    const uv = board.attributes.uv
    // 原片木纹竖向。六个面按实际边长取样，让前沿沿着顶面的纹理继续向下。
    for (let i = 0; i < uv.count; i++) {
      const face = Math.floor(i * 6 / uv.count)
      const u = uv.getX(i), v = uv.getY(i)
      const across = face === 2 || face === 3 ? 0.29 + v * 0.4 : (face === 5 ? 0.69 : 0.29) + (v - 1) * 0.0142
      uv.setXY(i, across, face < 2 ? 0.74 - u * 0.4 : 1 - u)
    }
    return board
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => {
    let active = true
    const loader = new TextureLoader()
    let ready = 0
    const textures = maps.map((name, index) => loader.load(sitePath(`textures/wood_table_001_${name}.jpg`), (map) => {
      if (!active) return map.dispose()
      if (index === 0) map.colorSpace = SRGBColorSpace
      map.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
      if (++ready === maps.length) {
        setWood(textures)
        invalidate()
      }
    }))
    return () => {
      active = false
      textures.forEach((map) => map.dispose())
    }
  }, [gl, invalidate])

  return <mesh geometry={geometry} position={[0, 0.733, 0]} castShadow receiveShadow>
    <meshPhysicalMaterial key={wood ? 'wood' : 'fallback'} color={wood ? honey : '#fff8ee'} {...(wood && { onBeforeCompile: stain })}
      map={wood?.[0] ?? fallback} normalMap={wood?.[1]} normalScale={[0.88, 0.88]}
      roughnessMap={wood?.[2]} roughness={wood ? 1 : 0.52}
      ior={1.49} clearcoat={0.08} clearcoatRoughness={0.56} />
  </mesh>
}

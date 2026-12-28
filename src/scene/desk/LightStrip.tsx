import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { AdditiveBlending, NormalBlending, type Group, type ShaderMaterial } from 'three'
import { drawSeconds, mixerTravel, stripPower, type GachaDraw } from '../../gacha/timeline'

type Props = { draw: GachaDraw | null }

// Two concentric tubes share a travelling pulse. The outer tube is only a
// local soft halo, so neither the desk nor the reading slip needs bloom.
const ledVertex = `
  varying vec2 vUv;
  varying float facing;
  void main() {
    vUv = uv;
    vec4 eye = modelViewMatrix * vec4(position, 1.);
    facing = max(0., dot(normalize(normalMatrix * normal), normalize(-eye.xyz)));
    gl_Position = projectionMatrix * eye;
  }
`
const ledFragment = `
  varying vec2 vUv;
  varying float facing;
  uniform float power, travel, count, halo;
  void main() {
    float d = fract(vUv.x * count);
    float segment = smoothstep(.015, .075, min(d, 1.-d));
    float phase = 6.283185 * (vUv.x * 2.0 + travel);
    vec3 spectrum = .54 + .46 * cos(phase + vec3(0., -2.0944, 2.0944));
    // Lower chroma in linear light without changing the pulse luminance.
    vec3 rgb = spectrum * spectrum;
    float luma = dot(rgb, vec3(.2126, .7152, .0722));
    vec3 muted = mix(vec3(luma), rgb, .54);
    float energy = power * (.5 + .5 * cos(phase * 2.));
    vec3 color = mix(muted, vec3(1., .97, .88), energy * .48);
    color *= .69 + .31 * power;
    float alpha = power;
    if (halo > .5) {
      alpha *= (.24 + .24 * power + .28 * energy) * pow(facing, 2.);
    } else {
      color = mix(vec3(.22,.08,.04), color, segment);
    }
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`

export function LightStrip({ draw, radius, width, count, delay }: Props & {
  radius: number; width: number; count: number; delay: number
}) {
  const strip = useRef<Group>(null)
  const core = useRef<ShaderMaterial>(null)
  const glow = useRef<ShaderMaterial>(null)
  useFrame(() => {
    if (!strip.current) return
    const t = draw && !draw.reduced ? drawSeconds(draw) : 0
    const power = stripPower(t, delay)
    strip.current.visible = power > 0
    if (!strip.current.visible) return
    const travel = mixerTravel(t) * 1.14 + delay * 0.6
    for (const layer of [core.current, glow.current]) {
      if (!layer) continue
      layer.uniforms.power.value = power
      layer.uniforms.travel.value = travel
    }
  })
  return <group ref={strip} visible={false}>{[false, true].map(halo => (
    <mesh key={Number(halo)} renderOrder={halo ? 4 : 3}>
      <torusGeometry args={[radius, width * (halo ? 3.25 : 1), 12, 96]} />
      <shaderMaterial ref={halo ? glow : core} vertexShader={ledVertex} fragmentShader={ledFragment}
        uniforms={{ count: { value: count }, halo: { value: Number(halo) }, power: { value: 0 }, travel: { value: 0 } }}
        transparent depthWrite={false} blending={halo ? AdditiveBlending : NormalBlending} toneMapped={false} />
    </mesh>
  ))}</group>
}

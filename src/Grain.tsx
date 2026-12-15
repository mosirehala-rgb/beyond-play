import { useEffect, useRef } from 'react'

export function Grain() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const layer = ref.current
    if (!layer) return
    const tile = document.createElement('canvas')
    tile.width = tile.height = 192
    const ctx = tile.getContext('2d')
    if (!ctx) return

    const image = ctx.createImageData(tile.width, tile.height)
    let seed = 31217
    for (let pixel = 0; pixel < image.data.length; pixel += 4) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      const shade = 16 + (seed >>> 24) * (224 / 255)
      image.data[pixel] = shade
      image.data[pixel + 1] = shade
      image.data[pixel + 2] = shade
      image.data[pixel + 3] = 255
    }
    ctx.putImageData(image, 0, 0)
    layer.style.setProperty('--grain-texture', `url(${tile.toDataURL()})`)
  }, [])

  return <div ref={ref} className="grain" aria-hidden="true" />
}

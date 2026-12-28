import { useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { SITE_NAME } from '../../site'

const textFont = '"Noto Sans SC", "PingFang SC", sans-serif'

export function useTextTexture(texture: CanvasTexture, paint: Paint, sample: string) {
  const invalidate = useThree(state => state.invalidate)
  useEffect(() => {
    let current = true
    document.fonts.load('16px "Noto Sans SC"', sample).then(faces => {
      if (!current || !faces.length) return
      const canvas = texture.image as HTMLCanvasElement
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      paint(ctx, canvas.width, canvas.height)
      texture.needsUpdate = true
      invalidate()
    }).catch(() => { /* Use the initial fallback font. */ })
    return () => { current = false }
  }, [texture, paint, sample, invalidate])
}

type Paint = (context: CanvasRenderingContext2D, width: number, height: number) => void

export function usePaintedTexture(paint: Paint, width = 512, height = 256, colorData = true) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    paint(canvas.getContext('2d')!, width, height)
    const result = new CanvasTexture(canvas)
    if (colorData) result.colorSpace = SRGBColorSpace
    result.anisotropy = 8
    return result
  }, [paint, width, height, colorData])

  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

function randomSequence(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function grain(ctx: CanvasRenderingContext2D, width: number, height: number, random: () => number, lines: number, spread: number) {
  for (let line = 0; line < lines; line += 1) {
    const y = random() * height
    const curve = (random() - 0.5) * spread
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(width * 0.33, y + curve, width * 0.63, y - curve, width, y + curve * 0.15)
    ctx.strokeStyle = line % 4 === 0 ? 'rgba(255, 208, 158, 0.15)' : 'rgba(52, 24, 12, 0.17)'
    ctx.lineWidth = 0.4 + random() * 0.9
    ctx.stroke()
  }
}

// 桌面：实木三拼板，每块板略有色差，板缝压一道暗线。
export const paintWalnut: Paint = (ctx, width, height) => {
  const random = randomSequence(317)
  const colors = [[156, 108, 72], [167, 119, 82], [160, 112, 76]]
  const pixels = ctx.createImageData(width, height)
  for (let y = 0; y < height; y += 1) {
    const band = Math.min(2, Math.floor(y * 3 / height))
    const row = y - band * height / 3
    const [red, green, blue] = colors[band]
    // Stagger the growth rings on each board and bend them around an off-centre knot.
    const knotY = (row - 59 - band * 11) / 39
    for (let x = 0; x < width; x += 1) {
      const across = x / width
      const knotX = (across - (0.29 + 0.22 * (band % 2))) * 15
      const knotDistance = knotX * knotX + knotY * knotY
      const swell = 17 * Math.exp(-knotDistance)
      const arch = 18 * Math.sin(across * 3.3 + band * 1.47) * Math.sin(row * 0.012 + band)
      const waviness = arch + 8 * Math.sin(across * 5.6 + band + row * 0.016) + 2.7 * Math.sin(across * 25 + row * 0.031)
      const grainAt = row + waviness + swell
      const fine = Math.sin(grainAt * 1.54 + Math.sin(across * 18) * 0.74)
      const heartwood = Math.sin(grainAt * 0.16 + across * 3) * 4 + Math.sin(grainAt * 0.46 + across * 8) * 2
      const figure = Math.sin(across * 7 + row * 0.027 + band * 4) * 4 - Math.exp(-knotDistance * 6) * 13
      const joint = band && row < 1.5 ? -31 : band && row < 2.6 ? 8 : 0
      const tone = heartwood + figure - 8 * Math.pow(Math.max(0, fine), 5) + (random() - 0.5) * 6 + joint
      const index = (y * width + x) * 4
      pixels.data[index] = red + tone
      pixels.data[index + 1] = green + tone * 0.86
      pixels.data[index + 2] = blue + tone * 0.72
      pixels.data[index + 3] = 255
    }
  }
  ctx.putImageData(pixels, 0, 0)
}

// 家具部件：整块木料，不带拼缝。
export const paintTimber: Paint = (ctx, width, height) => {
  const random = randomSequence(911)
  const timber = ctx.createLinearGradient(0, 0, 0, height)
  timber.addColorStop(0, '#96603f')
  timber.addColorStop(0.5, '#a56e4a')
  timber.addColorStop(1, '#8b5637')
  ctx.fillStyle = timber
  ctx.fillRect(0, 0, width, height)
  grain(ctx, width, height, random, 220, 12)
}

export const paintWoodRelief: Paint = (ctx, width, height) => {
  const random = randomSequence(433)
  ctx.fillStyle = '#818181'
  ctx.fillRect(0, 0, width, height)
  for (let fiber = 0; fiber < 330; fiber += 1) {
    const y = random() * height
    const bend = (random() - 0.5) * height * 0.048
    ctx.strokeStyle = fiber % 3 ? '#737373' : '#929292'
    ctx.lineWidth = 0.35 + random() * 1.15
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(width * 0.36, y + bend, width * 0.7, y - bend, width, y + bend * 0.2)
    ctx.stroke()
  }
}

export const paintFineRelief: Paint = (ctx, width, height) => {
  const random = randomSequence(129)
  const pixels = ctx.createImageData(width, height)
  for (let index = 0; index < pixels.data.length; index += 4) {
    const tone = 110 + random() * 45
    pixels.data[index] = tone
    pixels.data[index + 1] = tone
    pixels.data[index + 2] = tone
    pixels.data[index + 3] = 255
  }
  ctx.putImageData(pixels, 0, 0)
}

export const paintPageEdges: Paint = (ctx, width, height) => {
  const random = randomSequence(193)
  ctx.fillStyle = '#f4e5cd'
  ctx.fillRect(0, 0, width, height)
  for (let line = 0; line < 35; line += 1) {
    ctx.fillStyle = `rgba(110, 83, 54, ${0.12 + random() * 0.14})`
    ctx.fillRect(0, height * (line + random()) / 35, width, 1)
  }
}

export const paintRuler: Paint = (ctx, width, height) => {
  const random = randomSequence(504)
  ctx.fillStyle = '#d6d2c6'
  ctx.fillRect(0, 0, width, height)
  for (let y = 0; y < height; y += 1) {
    ctx.fillStyle = `rgba(84, 83, 78, ${random() * 0.15})`
    ctx.fillRect(0, y, width, 1)
  }
  ctx.fillStyle = '#383b39'
  ctx.font = '25px sans-serif'
  ctx.textAlign = 'center'
  for (let tick = 0; tick <= 40; tick += 1) {
    const x = 21 + tick * (width - 42) / 40
    const major = tick % 10 === 0
    ctx.fillRect(x, 1, major ? 2.8 : 1.5, major ? 38 : tick % 2 === 0 ? 26 : 17)
    if (major) ctx.fillText(String(tick / 2), x, 70)
  }
}

export const paintCork: Paint = (ctx, width, height) => {
  const random = randomSequence(125)
  const hues = ['#a97349', '#d8ab77', '#bd8a5c', '#99603c', '#dca46b', '#bd8253', '#c99561']
  ctx.fillStyle = '#ba8051'
  ctx.fillRect(0, 0, width, height)

  // Fine cork granules, with crevices along a few broken edges.
  for (let chip = 0; chip < 22000; chip += 1) {
    const x = random() * width
    const y = random() * height
    const radius = 0.9 + random() ** 1.6 * 4
    const angle = random() * Math.PI
    ctx.beginPath()
    for (let i = 0; i < 5; i++) {
      const a = angle + i * Math.PI * 0.4
      const size = radius * (0.58 + random() * 0.62)
      ctx.lineTo(x + size * Math.cos(a), y + size * Math.sin(a))
    }
    ctx.closePath()
    ctx.fillStyle = hues[Math.floor(random() * hues.length)]
    ctx.fill()
    if (chip % 5 === 0) {
      ctx.strokeStyle = 'rgba(81, 36, 12, 0.24)'
      ctx.lineWidth = 0.7
      ctx.stroke()
    }
  }
  for (let i = 0; i < 12500; i++) {
    ctx.fillStyle = i % 3 ? 'rgba(42, 18, 3, 0.32)' : 'rgba(255, 231, 184, 0.4)'
    ctx.fillRect(random() * width, random() * height, 0.4 + random() * 1.5, 0.5 + random())
  }
  for (const [x, y] of [[width, 0], [0, height]]) {
    const edge = ctx.createLinearGradient(0, 0, x, y)
    edge.addColorStop(0, 'rgba(57, 29, 11, 0.76)')
    edge.addColorStop(0.045, 'rgba(57, 29, 11, 0)')
    edge.addColorStop(0.965, 'rgba(57, 29, 11, 0)')
    edge.addColorStop(1, 'rgba(57, 29, 11, 0.52)')
    ctx.fillStyle = edge
    ctx.fillRect(0, 0, width, height)
  }
}

// 切割垫：细网格 + 每五格加粗 + 边框。
export const paintMat: Paint = (ctx, width, height) => {
  ctx.fillStyle = '#4a6152'
  ctx.fillRect(0, 0, width, height)
  const margin = 14
  const step = (width - margin * 2) / 27

  for (let line = 0; line <= 27; line += 1) {
    const x = margin + line * step
    ctx.strokeStyle = line % 5 === 0 ? '#b9c0a2' : '#7f917f'
    ctx.lineWidth = line % 5 === 0 ? 1.4 : 0.7
    ctx.beginPath()
    ctx.moveTo(x, margin)
    ctx.lineTo(x, height - margin)
    ctx.stroke()
  }
  for (let line = 0; line <= 18; line += 1) {
    const y = margin + line * step
    ctx.strokeStyle = line % 5 === 0 ? '#b9c0a2' : '#7f917f'
    ctx.lineWidth = line % 5 === 0 ? 1.4 : 0.7
    ctx.beginPath()
    ctx.moveTo(margin, y)
    ctx.lineTo(width - margin, y)
    ctx.stroke()
  }
  ctx.strokeStyle = '#c9c7a6'
  ctx.lineWidth = 2.2
  ctx.strokeRect(margin, margin, width - margin * 2, height - margin * 2)
}

// 纸片：浅米色纸面 + 一条标题 + 几行正文。
export const paintPaper: Paint = (ctx, width, height) => {
  ctx.fillStyle = '#f7efdf'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#7a5c44'
  ctx.fillRect(width * 0.1, height * 0.14, width * 0.46, height * 0.07)
  ctx.strokeStyle = 'rgba(116, 92, 68, 0.5)'
  ctx.lineWidth = 1.4
  for (let line = 0; line < 5; line += 1) {
    const y = height * (0.36 + line * 0.12)
    ctx.beginPath()
    ctx.moveTo(width * 0.1, y)
    ctx.lineTo(width * (0.9 - (line % 2) * 0.22), y)
    ctx.stroke()
  }
}

export const paintProjection: Paint = (ctx, width, height) => {
  const gradient = ctx.createLinearGradient(0, height, width, 0)
  gradient.addColorStop(0, '#fff2d5')
  gradient.addColorStop(1, '#f9e8ca')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#665c4e'
  ctx.font = '400 36px ' + textFont
  ctx.fillText('欢迎来到', width * 0.5, height * 0.21)
  ctx.fillStyle = '#151515'
  ctx.font = '500 84px ' + textFont
  ctx.fillText(SITE_NAME, width * 0.5, height * 0.4)
  ctx.font = '400 40px ' + textFont
  ctx.fillText('游戏设计与游戏化体验', width * 0.5, height * 0.6)
  ctx.fillStyle = '#665c4e'
  ctx.font = '400 32px ' + textFont
  ctx.fillText('学习  ·  实践  ·  案例  ·  研究', width * 0.5, height * 0.74)
}

// A static pixel-art wallpaper, visible through the glass during the camera move.
export const paintMonitor: Paint = (ctx, width, height) => {
  const sky = ctx.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, '#b9c1ca')
  sky.addColorStop(0.68, '#f3d5b9')
  sky.addColorStop(1, '#ffe6c1')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = 'rgba(255,249,228,0.64)'
  for (const [x, y] of [[112, 183], [709, 94], [590, 244]]) {
    ctx.fillRect(x, y, 111, 8)
    ctx.fillRect(x + 20, y - 8, 69, 8)
    ctx.fillRect(x + 36, y - 16, 30, 8)
  }
  for (const [layer, color] of ['#b5aea0', '#85938a', '#566f67'].entries()) {
    ctx.fillStyle = color
    for (let x = 0; x < width; x += 9) {
      const edge = Math.abs(x / width - 0.5) * 2
      const ridge = 26 + 102 * edge ** 2 + 15 * Math.sin(x * 0.023 + layer) + 7 * Math.sin(x * 0.071)
      const rise = Math.max(0, Math.round((ridge - layer * 29) / 9) * 9)
      ctx.fillRect(x, height - rise, 9, rise)
    }
  }
  ctx.save()
  ctx.translate(width / 2, height * 0.5)
  ctx.fillStyle = '#5b5352'
  ctx.strokeStyle = '#5b5352'
  ctx.lineJoin = 'round'
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.moveTo(-45, -38)
  ctx.bezierCurveTo(-78, -39, -80, -5, -86, 30)
  ctx.bezierCurveTo(-91, 64, -61, 66, -38, 30)
  ctx.lineTo(38, 30)
  ctx.bezierCurveTo(61, 66, 91, 64, 86, 30)
  ctx.bezierCurveTo(80, -5, 78, -39, 45, -38)
  ctx.closePath()
  ctx.stroke()
  ctx.fillRect(-58, -8, 33, 9)
  ctx.fillRect(-46, -20, 9, 33)
  for (const [x, y] of [[32, -4], [46, 10], [46, -18], [60, -4]]) {
    ctx.beginPath()
    ctx.arc(x, y, 5.5, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

export function paintContact(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const center = width / 2
  const ink = ctx.createRadialGradient(center, center, center * 0.16, center, center, center)
  ink.addColorStop(0, 'rgba(32, 16, 7, 0.73)')
  ink.addColorStop(0.62, 'rgba(32, 16, 7, 0.46)')
  ink.addColorStop(1, 'rgba(45, 30, 20, 0)')
  ctx.fillStyle = ink
  ctx.fillRect(0, 0, width, height)
}

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, type MouseEvent, type RefObject } from 'react'
import { MathUtils, Vector3 } from 'three'
import { MEDIA, pathOf, type Hoverable, type MediaRoute } from '../route'
import { DeviceIcon } from '../ui/Icon'
import { isNarrowDesk, type Point3 } from './desk/layout'

const tags = {
  gacha: { label: '趣味知识', offset: [0, 1.16, 0.04] },
  library: { label: '资源库', offset: [0, 0.41, 0.06] },
  learning: { label: '课程学习', offset: [0, 1.11, 0.02] },
  graph: { label: '知识图谱', offset: [0, 0.87, 0.06] },
  cases: { label: '案例馆', offset: [0, 0.26, 0.04] },
  lab: { label: '实验台', offset: [0, 0.19, 0.06] },
  journal: { label: '手账', offset: [0, 0.05, -0.12] },
} satisfies Record<Hoverable, { label: string; offset: Point3 }>

type Tag = keyof typeof tags
const tagNames = Object.keys(tags) as Tag[]
const narrowCasesAnchor: Point3 = [0, 0, 0.08]
export type TagElements = RefObject<Map<Tag, HTMLElement>>

export function DeskTagTracker({ elements, visible }: { elements: TagElements; visible: boolean }) {
  const { camera, scene, size, invalidate } = useThree()
  const point = useMemo(() => new Vector3(), [])

  useEffect(() => { if (visible) invalidate() }, [visible, invalidate])

  useFrame(() => {
    if (!visible) return
    const devices = scene.getObjectByName('desk-devices')
    for (const device of devices?.children ?? []) {
      const name = device.name as Tag
      const node = elements.current.get(name)
      if (!node) continue
      const { x, y, z } = device.position
      const below = name === 'cases' && isNarrowDesk(size.width, size.height)
      const [dx, dy, dz] = below ? narrowCasesAnchor : tags[name].offset
      point.set(x + dx, y + dy, z + dz).project(camera)

      const halfWidth = node.offsetWidth / 2
      const left = MathUtils.clamp((point.x + 1) * size.width / 2, halfWidth + 8, size.width - halfWidth - 8)
      const projectedTop = (1 - point.y) * size.height / 2
      const height = node.offsetHeight
      const top = below
        ? MathUtils.clamp(projectedTop, 6, Math.max(6, size.height - height - 14))
        : MathUtils.clamp(projectedTop, height + 14, Math.max(height + 14, size.height - 8))
      const gap = below ? '6px' : 'calc(-100% - 6px)'
      node.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px) translate(-50%, ${gap})`
      node.dataset.positioned = 'true'
    }
  })

  return null
}

type NavigationProps = {
  elements: TagElements
  visible: boolean
  hovered: Hoverable | null
  onOpenGacha: () => void
  onOpen: (route: MediaRoute) => void
}

export function DeskNavigation({ elements, visible, hovered, onOpenGacha, onOpen }: NavigationProps) {
  function follow(event: MouseEvent<HTMLAnchorElement>, route: MediaRoute) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onOpen(route)
  }

  return (
    <>
    <nav className="desk-navigation" aria-label="桌面媒介" aria-hidden={!visible} inert={!visible} data-click-sound="custom">
      {tagNames.map((name) => {
        const { label } = tags[name]
        // 扭蛋机在桌面场景内聚焦，不打开子页面。
        if (name === 'gacha') {
          const registerGacha = (node: HTMLButtonElement | null) => {
            if (node) elements.current.set(name, node)
            else elements.current.delete(name)
          }
          return (
            <button className="desk-tag" type="button" key={name} ref={registerGacha} data-hovered={hovered === name}
              onClick={onOpenGacha}><DeviceIcon route={name} />{label}</button>
          )
        }
        const register = (node: HTMLElement | null) => {
          if (node) elements.current.set(name, node)
          else elements.current.delete(name)
        }
        return (
          <a className="desk-tag" key={name} ref={register} data-hovered={hovered === name}
            href={pathOf(name)} aria-label={MEDIA[name]} onClick={(event) => follow(event, name)}><DeviceIcon route={name} />{label}</a>
        )
      })}
    </nav>
    {visible && <details className="desk-quick-nav">
      <summary>桌面入口</summary>
      <nav aria-label="快捷桌面入口" data-click-sound="custom">
        {tagNames.map((name) => name === 'gacha'
          ? <button key={name} type="button" onClick={onOpenGacha}><DeviceIcon route={name} />{tags[name].label}</button>
          : <a key={name} href={pathOf(name)} onClick={(event) => follow(event, name)}><DeviceIcon route={name} />{tags[name].label}</a>)}
      </nav>
    </details>}
    </>
  )
}

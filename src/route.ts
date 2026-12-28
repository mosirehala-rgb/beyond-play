import { useSyncExternalStore } from 'react'
import { saveCurrentView } from './viewHistory'
import { SITE_BASE } from './site'

export const MEDIA = {
  learning: '系统学习中心',
  library: '知识资源库',
  cases: '游戏案例馆',
  lab: '设计实验室',
  journal: '个人知识档案',
  graph: '知识图谱',
} as const

export type MediaRoute = keyof typeof MEDIA
export type Route = 'landing' | MediaRoute
// 桌面上能被指到的东西：六个媒介进子页面，扭蛋机只在全景里弹出卡片。
export type Hoverable = MediaRoute | 'gacha'

export function pathOf(route: Route) {
  return route === 'landing' ? SITE_BASE : `${SITE_BASE}${route}`
}

function getRoute(): Route {
  const pathname = window.location.pathname
  if (!pathname.startsWith(SITE_BASE)) return 'landing'
  const segment = pathname.slice(SITE_BASE.length).split('/')[0]
  return Object.hasOwn(MEDIA, segment) ? (segment as MediaRoute) : 'landing'
}

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  return () => window.removeEventListener('popstate', onChange)
}

export function goTo(route: Route, anchor?: string) {
  const path = pathOf(route) + (anchor ? `#${encodeURIComponent(anchor)}` : '')
  if (window.location.pathname + window.location.search + window.location.hash === path) return
  const from = getRoute()
  if (from !== 'landing') saveCurrentView()
  const previous = from !== 'landing' && route !== 'landing' ? from : null
  window.history.pushState({ previous }, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

export function useRoute() {
  return useSyncExternalStore(subscribe, getRoute)
}

export function usePreviousPage() {
  return useSyncExternalStore(subscribe, (): MediaRoute | null => {
    const from = history.state?.previous
    return from && Object.hasOwn(MEDIA, from) ? from : null
  })
}

export function returnToPreviousPage() {
  if (!history.state?.previous) return
  saveCurrentView()
  history.back()
}

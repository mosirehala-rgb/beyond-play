import { useEffect, useLayoutEffect, useState } from 'react'

const saveEvent = 'beyond-play:save-view'
const scrollers = ['.course-browser-body', '.journal-page', '.journal-index', '.journal-book', '.case-analysis', '.case-detail-heading', '.case-detail', '.library-filters', '.library-catalog', '.graph-scope', '.journal-filters .filter-row:nth-child(2) .filter-options']

// The browser owns the stack. Only application-created entries have a return button.
export function saveCurrentView() {
  const surface = document.querySelector<HTMLElement>('.focus-content[data-visible="true"] .focus-surface')
  if (!surface) return
  const state: Record<string, unknown> = {}
  window.dispatchEvent(new CustomEvent(saveEvent, { detail: state }))
  const target = document.activeElement
  const links = Array.from(surface.querySelectorAll('a[href]'))
  const link = target instanceof HTMLAnchorElement && surface.contains(target) ? {
    href: target.href, index: links.indexOf(target), top: target.getBoundingClientRect().top,
  } : null
  const view = {
    state, link, top: surface.scrollTop,
    scroll: scrollers.map(selector => surface.querySelector(selector)?.scrollTop ?? 0),
    open: Array.from(surface.querySelectorAll('details'), el => el.open),
  }
  history.replaceState({ ...history.state, view }, '')
}

// Save only ephemeral controls needed to reproduce the page, never the learning archive.
export function useViewState<T>(name: string, initial: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    const state = typeof history === 'undefined' ? undefined : history.state?.view?.state
    if (state && Object.hasOwn(state, name)) return state[name] as T
    return typeof initial === 'function' ? (initial as () => T)() : initial
  })
  useLayoutEffect(() => {
    function save(event: Event) { (event as CustomEvent).detail[name] = value }
    function restore() {
      const state = history.state?.view?.state
      if (state && Object.hasOwn(state, name)) setValue(state[name])
    }
    window.addEventListener(saveEvent, save)
    window.addEventListener('popstate', restore)
    return () => {
      window.removeEventListener(saveEvent, save)
      window.removeEventListener('popstate', restore)
    }
  }, [name, value])
  return [value, setValue] as const
}

export function useRestoreView(visible: boolean, anchor: string) {
  useEffect(() => {
    const view = history.state?.view
    if (!visible || !view) return
    // Wait until the camera and the page's normal heading focus have settled.
    const frame = requestAnimationFrame(() => {
      const surface = document.querySelector<HTMLElement>('.focus-content[data-visible="true"] .focus-surface')
      if (!surface) return
      surface.querySelectorAll('details').forEach((el, i) => {
        if (typeof view.open[i] === 'boolean') el.open = view.open[i]
      })
      surface.scrollTop = view.top
      scrollers.forEach((selector, i) => {
        const pane = surface.querySelector(selector)
        if (pane) pane.scrollTop = view.scroll[i]
      })
      if (!view.link) return
      const links = Array.from(surface.querySelectorAll<HTMLAnchorElement>('a[href]'))
      const link = links[view.link.index]?.href === view.link.href ? links[view.link.index]
        : links.find(item => item.href === view.link.href)
      if (!link?.getClientRects().length) return
      link.focus({ preventScroll: true })
      if (!link.closest('.study-screen-header, .journal-tabs')) {
        const pane = link.closest('.course-browser-body, .journal-page, .journal-index, .case-analysis, .case-detail-heading, .library-catalog') ?? surface
        pane.scrollTop += link.getBoundingClientRect().top - view.link.top
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [visible, anchor])
}

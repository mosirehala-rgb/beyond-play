import { flushSync } from 'react-dom'
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'
import { getKnowledge, getLesson, knowledgeHref, lessonHref, type KnowledgeId, type LessonId } from '../../content/knowledge'
import { goTo, type MediaRoute } from '../../route'
import { SITE_BASE, sitePath } from '../../site'

function subscribeAnchor(notify: () => void) {
  window.addEventListener('hashchange', notify)
  window.addEventListener('popstate', notify)
  return () => {
    window.removeEventListener('hashchange', notify)
    window.removeEventListener('popstate', notify)
  }
}

export function useAnchor() {
  return useSyncExternalStore(subscribeAnchor, () => window.location.hash.slice(1))
}

export function useContentHeading(visible: boolean, key: string) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (!visible || !heading.current) return
    heading.current.closest('.focus-surface')?.scrollTo(0, 0)
    heading.current.focus({ preventScroll: true })
  }, [visible, key])
  return heading
}

export function FocusLink({ route, href, anchor, className, current, ariaLabel, tabIndex, onNavigate, transition, children }: {
  route: MediaRoute; href: string; anchor?: string; className?: string; current?: boolean;
  ariaLabel?: string; tabIndex?: number; onNavigate?: () => void; transition?: boolean; children: ReactNode
}) {
  return (
    <a href={href.startsWith(SITE_BASE) ? href : sitePath(href)} className={className} tabIndex={tabIndex} aria-label={ariaLabel} aria-current={current ? 'page' : undefined} onClick={(event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      onNavigate?.()
      const navigate = () => goTo(route, anchor)
      if (transition && document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.startViewTransition(() => flushSync(navigate))
      } else {
        navigate()
      }
    }}>{children}</a>
  )
}

export function KnowledgeLink({ id }: { id: KnowledgeId }) {
  const node = getKnowledge(id)
  return node && <FocusLink route="library" href={knowledgeHref(id)} anchor={id}>{node.title}</FocusLink>
}

export function LessonLink({ id, current }: { id: LessonId; current?: boolean }) {
  const lesson = getLesson(id)
  return lesson && <FocusLink route="learning" href={lessonHref(id)} anchor={id} current={current}>{lesson.number} {lesson.title}</FocusLink>
}

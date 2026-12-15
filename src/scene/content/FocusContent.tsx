import type { CSSProperties } from 'react'
import type { MediaRoute } from '../../route'
import { CONTENT_SURFACES } from '../desk/layout'
import { FRAME_FILL, LEARNING_FRAME_CLEARANCE, LEARNING_FRAME_FILL } from '../shots'
import { LabScreen } from './LabScreen'
import { GraphScreen } from './GraphScreen'
import { JournalScreen } from './JournalScreen'
import { CourseScreen } from './CourseScreen'
import { LibraryScreen } from './LibraryScreen'
import { CaseScreen } from './CaseScreen'
import './focus-content.css'
import './presentation/presentation.css'
import './presentation/features.css'

type ScreenRoute = keyof typeof CONTENT_SURFACES | 'lab' | 'graph' | 'journal'

export function hasFocusContent(route: MediaRoute | 'landing'): route is ScreenRoute {
  return route !== 'landing'
}

export function FocusContent({ route, visible, presented = false, current = true }: {
  route: ScreenRoute; visible: boolean; presented?: boolean; current?: boolean
}) {
  const ratio = route === 'lab' ? 1.7 : route === 'graph' ? 1.9 : route === 'journal' ? 1.36
    : CONTENT_SURFACES[route][0] / CONTENT_SURFACES[route][1]
  const fill = route === 'learning' ? LEARNING_FRAME_FILL : route === 'journal' ? 0.73 : FRAME_FILL
  const width = `${fill * 100}vw`
  const heightLimit = route === 'learning'
    ? `min(${fill * ratio * 100}dvh, max(${ratio * 50}dvh, calc(${ratio * 100}dvh - ${ratio * LEARNING_FRAME_CLEARANCE}px)))`
    : `${fill * ratio * 100}dvh`
  return (
    <div className="focus-content" data-visible={visible} data-presentation={presented ? route : undefined} data-current={current}
      inert={!visible} aria-hidden={!visible}>
      <section className={`focus-surface focus-surface--${route}`} aria-label={{ learning: '课程屏幕', library: '投影光幕', cases: '案例馆屏幕', lab: '实验电子光幕', graph: '知识研究墙', journal: '手账内页' }[route]}
        style={{ '--surface-width': `min(${width}, ${heightLimit})`, '--surface-ratio': ratio } as CSSProperties}>
        {route === 'learning' && <CourseScreen visible={visible} />}
        {route === 'library' && <LibraryScreen visible={visible} />}
        {route === 'cases' && <CaseScreen visible={visible} />}
        {route === 'lab' && <LabScreen visible={visible} />}
        {route === 'graph' && <GraphScreen visible={visible} />}
        {route === 'journal' && <JournalScreen visible={visible} />}
      </section>
    </div>
  )
}

import type { CSSProperties } from 'react'
import { useRestoreView } from '../../viewHistory'
import { useAnchor } from './FocusLinks'
import type { MediaRoute } from '../../route'
import { CONTENT_SURFACES } from '../desk/layout'
import { JOURNAL_FRAME_FILL, JOURNAL_FRAME_CLEARANCE, FRAME_FILL, LEARNING_FRAME_CLEARANCE, LEARNING_FRAME_FILL } from '../shots'
import { LabScreen } from './LabScreen'
import { GraphScreen } from './GraphScreen'
import { JournalScreen } from './JournalScreen'
import { CourseScreen } from './CourseScreen'
import { LibraryScreen } from './LibraryScreen'
import { CaseScreen } from './CaseScreen'
import './focus-content.css'
import './study-screen.css'
import './presentation/presentation.css'
import './presentation/features.css'
import './page-layout.css'
import './practice.css'

type ScreenRoute = keyof typeof CONTENT_SURFACES | 'lab' | 'graph' | 'journal'

export function hasFocusContent(route: MediaRoute | 'landing'): route is ScreenRoute {
  return route !== 'landing'
}

export function FocusContent({ route, visible, presented = false, current = true }: {
  route: ScreenRoute; visible: boolean; presented?: boolean; current?: boolean
}) {
  useRestoreView(visible, useAnchor())
  const studyFrame = route === 'learning' || route === 'library'
  const ratio = studyFrame ? CONTENT_SURFACES.learning[0] / CONTENT_SURFACES.learning[1] : route === 'lab' ? 1.7 : route === 'graph' ? 1.9 : route === 'journal' ? 1.7
    : CONTENT_SURFACES[route][0] / CONTENT_SURFACES[route][1]
  const fill = studyFrame ? LEARNING_FRAME_FILL : route === 'journal' ? JOURNAL_FRAME_FILL : FRAME_FILL
  const width = `${fill * 100}vw`
  const heightLimit = studyFrame
    ? `min(${fill * ratio * 100}dvh, max(${ratio * 50}dvh, calc(${ratio * 100}dvh - ${ratio * LEARNING_FRAME_CLEARANCE}px)))`
    : `${fill * ratio * 100}dvh`
  const journalHeight = `min(${fill * 100}dvh, max(50dvh, calc(100dvh - ${JOURNAL_FRAME_CLEARANCE}px)))`
  const style = route === 'journal'
    ? { '--surface-width': `min(92vw, ${ratio} * ${journalHeight})`, '--surface-height': journalHeight }
    : { '--surface-width': `min(${width}, ${heightLimit})`, '--surface-ratio': ratio }
  const theme = route === 'cases' || route === 'journal' ? '' : ' study-screen'
  return (
    <div className="focus-content" data-visible={visible} data-presentation={presented ? route : undefined} data-current={current}
      inert={!visible} aria-hidden={!visible}>
      <section className={`focus-surface focus-surface--${route}${theme}`} aria-label={{ learning: '课程屏幕', library: '投影光幕', cases: '案例馆屏幕', lab: '实验电子光幕', graph: '知识研究墙', journal: '手账内页' }[route]}
        style={style as CSSProperties}>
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

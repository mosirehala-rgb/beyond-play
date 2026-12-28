import type { KnowledgeId, LessonId } from '../../content/knowledge'
import { knowledgeStatus, lessonStatus, useArchive } from '../../content/learningArchive'
import { graphHref, StatusBadge } from './ArchiveControls'
import { FocusLink, KnowledgeLink, LessonLink } from './FocusLinks'

type RelatedCardsProps =
  | { lessons: readonly LessonId[]; nodes?: never; withGraph?: never }
  | { nodes: readonly KnowledgeId[]; lessons?: never; withGraph?: boolean }

export function RelatedCards({ lessons, nodes, withGraph }: RelatedCardsProps) {
  const archive = useArchive()
  const count = lessons?.length ?? nodes?.length
  if (!count) return null
  return <details className="related-section" id={withGraph ? 'lesson-links' : undefined}
    data-related={lessons ? 'lessons' : 'knowledge'}>
    <summary>{lessons ? '关联课程' : '关联知识'} <span className="related-count">{count}</span></summary>
    <ul className="library-related-list">
      {lessons?.map(id => <li className="study-card" key={id}>
        <LessonLink id={id} />
        <StatusBadge label={lessonStatus(archive, id)} />
      </li>)}
      {nodes?.map(id => {
        const status = withGraph ? knowledgeStatus(archive, id) : undefined
        return <li className="study-card" key={id} data-status={status}>
          <KnowledgeLink id={id} />
          {status && <div className="lesson-knowledge-meta">
            <StatusBadge label={status} />
            <FocusLink route="graph" href={graphHref(id)} anchor={id} className="lesson-knowledge-graph">
              图谱 <span aria-hidden="true">→</span>
            </FocusLink>
          </div>}
        </li>
      })}
    </ul>
  </details>
}

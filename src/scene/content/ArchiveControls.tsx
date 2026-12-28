import { Icon } from '../../ui/Icon'
import { useState } from 'react'
import { notify } from '../../ui/Feedback'
import { useReducedMotion } from '../../useReducedMotion'
import { getKnowledge, getLesson, sources, type KnowledgeId, type LessonId } from '../../content/knowledge'
import { knowledgeStatus, toggleArchiveItem, useArchive } from '../../content/learningArchive'
import { FocusLink } from './FocusLinks'

export function graphHref(id: KnowledgeId) {
  return `/graph#${id}`
}

export function JournalLink({ section, children }: { section: 'progress' | 'favorites' | 'practice'; children: string }) {
  return <FocusLink route="journal" href={`/journal#${section}`} anchor={section}><span className="journal-link-icon"><Icon name="journal" /></span>{children}</FocusLink>
}

export function StatusBadge({ label }: { label: string }) {
  return <span className="learning-status" data-active={label === '已完成' || label === '已学'}>{label}</span>
}

export function KnowledgeLearningActions({ id }: { id: KnowledgeId }) {
  const archive = useArchive()
  const [status, setStatus] = useState('')
  const learned = archive.learned.includes(id)
  function toggleLearned() {
    if (!toggleArchiveItem('learned', id)) {
      setStatus('当前浏览器无法保存记录。')
      return
    }
    setStatus(learned ? '已撤销学习标记。' : '已收录到手账的知识卡片。')
  }
  return <>
    <div className="reading-options archive-actions">
      <StatusBadge label={knowledgeStatus(archive, id)} />
      <button type="button" aria-pressed={learned} onClick={toggleLearned}>{learned ? '撤销已学标记' : '标记为已学'}</button>
    </div>
    {status && <p role="status">{status}</p>}
  </>
}

export function FavoriteIcon({ filled }: { filled: boolean }) {
  return <svg className="favorite-heart-icon" viewBox="0 0 24 24" aria-hidden="true"
    fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
    <path d="M12 20.4 4.4 13a5 5 0 0 1 7.1-7.1l.5.5.5-.5a5 5 0 0 1 7.1 7.1Z" />
  </svg>
}

export function FavoriteButton({ kind, id }:
  { kind: 'knowledge'; id: KnowledgeId } | { kind: 'lesson'; id: LessonId } | { kind: 'source'; id: string }) {
  const archive = useArchive()
  const reduced = useReducedMotion()
  const [burst, setBurst] = useState(0)
  const field = ({ knowledge: 'bookmarks', lesson: 'lessonFavorites', source: 'sourceFavorites' } as const)[kind]
  const isFavorite = archive[field].some((favoriteId) => favoriteId === id)
  const name = kind === 'knowledge' ? getKnowledge(id)?.title : kind === 'lesson' ? getLesson(id)?.title : sources[id]?.label
  const action = { knowledge: '收藏知识', lesson: '收藏课程', source: '收藏来源' }[kind]
  function toggle() {
    if (!toggleArchiveItem(field, id)) {
      notify({ text: '当前浏览器无法保存记录。', tone: 'error' })
      return
    }
    setBurst(value => value + 1)
    notify({ text: isFavorite ? '已取消收藏' : '已收藏到手账', detail: name, tone: isFavorite ? 'neutral' : 'saved' })
  }

  return <span className="favorite-control">
    <button type="button" className="favorite-heart-button" aria-pressed={isFavorite}
      aria-label={name ? `${action} · ${name}` : action} onClick={toggle}>
      <span key={burst} className="favorite-glyph" data-animate={burst > 0 && !reduced}>
        <FavoriteIcon filled={isFavorite} />
      </span>
      {burst > 0 && isFavorite && !reduced && <span className="favorite-burst" aria-hidden="true" key={'burst-' + burst}>
        <span className="favorite-ring" />
        {Array.from({ length: 8 }, (_, index) => <span className="favorite-spoke" key={index}
          style={{ transform: 'rotate(' + index * 45 + 'deg)' }}>
          <i /><i />
        </span>)}
      </span>}
    </button>
  </span>
}

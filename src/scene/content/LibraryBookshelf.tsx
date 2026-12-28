import type { CSSProperties, Ref } from 'react'
import { useLayoutMotion } from '../../ui/useLayoutMotion'
import storedCovers from '../../generated/library-book-covers.json'
import { sitePath } from '../../site'
import { FocusLink, KnowledgeLink, LessonLink } from './FocusLinks'
import { libraryTypes, type PublicationResource } from './libraryCatalog'
import './library-bookshelf.css'

export const shelfOrders = { default: '默认', year: '出版时间', author: '作者', title: '题名' } as const
export type ShelfOrder = keyof typeof shelfOrders
const collator = new Intl.Collator(['zh-CN', 'en'], { sensitivity: 'base', numeric: true })
type BookCover = { file: string; ratio: number; spine: string; edition?: string }
const bookCovers: Partial<Record<string, BookCover>> = storedCovers

export function comparePublications(a: PublicationResource, b: PublicationResource, order: ShelfOrder) {
  if (order === 'default') return 0
  if (order === 'year' && a.year !== b.year) return (b.year ?? 0) - (a.year ?? 0)
  if (order === 'author') {
    if (!a.author || !b.author) {
      if (a.author !== b.author) return a.author ? -1 : 1
    } else {
      const comparison = collator.compare(a.author, b.author)
      if (comparison) return comparison
    }
  }
  return collator.compare(a.title, b.title)
}

function PublicationPreview({ item }: { item: PublicationResource }) {
  if (item.type === 'book') {
    const cover = bookCovers[item.id]
    const binding = cover ? { '--cover-ratio': cover.ratio, '--book-spine': cover.spine } as CSSProperties : undefined
    return <div className="shelf-book-photo" style={binding} aria-hidden="true">
      <div className="shelf-book-face">
        {cover ? <img src={sitePath(cover.file)} alt="" loading="lazy" decoding="async" /> : <div className="shelf-no-cover">
          <span className="shelf-print-title">{item.title}</span>
          {item.author && <span className="shelf-print-byline">{item.author}</span>}
          <span className="shelf-no-cover-note">暂无封面</span>
        </div>}
      </div>
    </div>
  }

  const titleStart = item.citation.toLowerCase().indexOf(item.originalTitle.toLowerCase())
  const outlet = titleStart < 0 ? '' : item.citation.slice(titleStart + item.originalTitle.length).replace(/^[.\s]+/, '')
  return <div className="shelf-paper" title={item.title} aria-hidden="true">
    <span className="shelf-print-title">{item.title}</span>
    <span className="shelf-print-byline">{[item.author, item.year].filter(Boolean).join(' · ')}</span>
    {outlet && <span className="shelf-print-citation">{outlet}</span>}
  </div>
}

export function LibraryBookshelf({ items, order, onOrder }: {
  items: PublicationResource[]; order: ShelfOrder; onOrder: (order: ShelfOrder) => void
}) {
  const list = useLayoutMotion<HTMLUListElement>()
  return <section className="library-bookshelf" aria-label="文献展架">
    <div className="shelf-sort" role="group" aria-label="文献排序">
      <span aria-hidden="true">排序</span>
      {(Object.keys(shelfOrders) as ShelfOrder[]).map((value) => <button type="button" key={value}
        aria-pressed={order === value} onClick={() => onOrder(value)}>{shelfOrders[value]}</button>)}
    </div>
    <ul ref={list} className="shelf-grid">
      {items.map((item) => <li key={item.id} data-resource-id={item.id}>
        <FocusLink route="library" href={`/library#${item.id}`} anchor={item.id} className="shelf-item">
          <PublicationPreview item={item} />
          <span className="shelf-item-title">{item.title}</span>
          <span className="shelf-meta">
            <span>{[item.chapter ? '章节' : libraryTypes[item.type], item.year].filter(Boolean).join(' · ')}</span>
            {item.pdf && <span className="shelf-pdf-label">PDF</span>}
          </span>
        </FocusLink>
      </li>)}
    </ul>
  </section>
}

function PublicationCitation({ item }: { item: PublicationResource }) {
  const { citation, originalTitle } = item
  const start = citation.toLowerCase().indexOf(originalTitle.toLowerCase())
  // Some editions have different punctuation or a section number in the citation.
  const title = start >= 0 ? citation.slice(start, start + originalTitle.length)
    : citation.match(/(?:\(\d{4}\)\. |^OpenStax\. )(.+?)(?:\. |\?|\.$)/)?.[1]
  if (!title) return citation
  const index = start >= 0 ? start : citation.indexOf(title)
  return <>{citation.slice(0, index)}<mark className="lesson-keyword">{title}</mark>{citation.slice(index + title.length)}</>
}

export function LibraryPublicationDetail({ item, heading }: { item: PublicationResource; heading: Ref<HTMLHeadingElement> }) {
  const cover = item.type === 'book' ? bookCovers[item.id] : undefined
  return <article className="reading-view reading-article library-publication">
    <header className="shelf-publication-header">
      <PublicationPreview item={item} />
      <div className="shelf-publication-info">
        <p className="focus-eyebrow">{[item.chapter ? '章节' : libraryTypes[item.type], item.year].filter(Boolean).join(' · ')}</p>
        <h2 ref={heading} tabIndex={-1}>{item.title}</h2>
        <p className="shelf-citation"><PublicationCitation item={item} /></p>
        <div className="shelf-reading-links">
          {item.pdf && <a className="focus-action" href={item.pdf} target="_blank" rel="noreferrer">打开 PDF <span aria-hidden="true">↗</span></a>}
          {item.url && <a href={item.url} target="_blank" rel="noreferrer">查看出版或馆藏页面 <span aria-hidden="true">↗</span></a>}
        </div>
        {item.note && <p className="shelf-access-note">{item.note}</p>}
        {cover?.edition && <p className="shelf-access-note">{cover.edition}</p>}
      </div>
    </header>
    {(item.nodeIds.length > 0 || item.courseIds.length > 0) && <nav className="reading-links" aria-label="关联学习内容">
      {item.nodeIds.length > 0 && <><h3>关联知识</h3><ul>
        {item.nodeIds.map((id) => <li key={id}><KnowledgeLink id={id} /></li>)}
      </ul></>}
      {item.courseIds.length > 0 && <><h3>关联课程</h3><ul>
        {item.courseIds.map((id) => <li key={id}><LessonLink id={id} /></li>)}
      </ul></>}
    </nav>}
  </article>
}

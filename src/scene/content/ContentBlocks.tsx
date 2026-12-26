import { sources, type ContentBlock, type KnowledgeId, type LessonId } from '../../content/knowledge'
import frameworkFigures from '../../content/figures/frameworks.json'
import { sitePath } from '../../site'
import { KnowledgeLink, LessonLink } from './FocusLinks'
import { FavoriteButton } from './ArchiveControls'

type FigureLink = { label: string; href: string }
const figures: Record<keyof typeof frameworkFigures, {
  width: number; height: number; alt: string; caption: string; source?: FigureLink; license?: FigureLink
}> = frameworkFigures

export function RichText({ value }: { value: string }) {
  return value.split(/(\*\*[^*]+\*\*|==[^=]+==|\[\[(?:KN\d+|C\d+-L\d+)\]\])/).map((part, index) => {
    if (/^\[\[KN\d+\]\]$/.test(part)) return <KnowledgeLink key={index} id={part.slice(2, -2) as KnowledgeId} />
    if (/^\[\[C\d+-L\d+\]\]$/.test(part)) return <LessonLink key={index} id={part.slice(2, -2) as LessonId} />
    if (part.startsWith('==') && part.endsWith('==')) return <mark className="lesson-keyword" key={index}>{part.slice(2, -2)}</mark>
    return part.startsWith('**') && part.endsWith('**') ? <strong key={index}>{part.slice(2, -2)}</strong> : part
  })
}

export function ContentBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return blocks.map((block, index) => {
    switch (block.kind) {
      case 'paragraph': return <p key={index}><RichText value={block.text} /></p>
      case 'subheading': return <h4 key={index}><RichText value={block.text} /></h4>
      case 'formula': return <pre className="content-formula" key={index}><code>{block.text}</code></pre>
      case 'figure': {
        const { width, height, alt, caption, source, license } = figures[block.figure]
        const src = sitePath(`learning-figures/${block.figure}.png`)
        return <figure key={index} className="reading-figure">
          <a className="reading-figure-image" href={src} target="_blank" rel="noreferrer" aria-label={`查看大图，${alt}`}>
            <img src={src} width={width} height={height} alt={alt} loading="lazy" decoding="async" />
          </a>
          <figcaption>
            <p>{caption}</p>
            {source && <small>
              <a href={source.href} target="_blank" rel="noreferrer">{source.label}</a>
              {license && <> · <a href={license.href} target="_blank" rel="noreferrer">{license.label}</a></>}
            </small>}
          </figcaption>
        </figure>
      }
      case 'list': {
        const List = block.ordered ? 'ol' : 'ul'
        return <List key={index}>{block.items.map((item, itemIndex) => <li key={itemIndex}><RichText value={item} /></li>)}</List>
      }
      case 'table': return (
        <div className="content-table" key={index}>
          <table>
            <thead><tr>{block.headers.map((header, column) => <th key={column} scope="col"><RichText value={header} /></th>)}</tr></thead>
            <tbody>{block.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>{row.map((cell, column) => column === 0
                ? <th key={column} scope="row"><RichText value={cell} /></th>
                : <td key={column}><RichText value={cell} /></td>)}</tr>
            ))}</tbody>
          </table>
        </div>
      )
    }
  })
}

export function References({ ids, showIds = true, inline = false }: { ids: string[]; showIds?: boolean; inline?: boolean }) {
  if (!ids.length) return null
  const list = <ul>{ids.map((id) => {
        const source = sources[id]
        if (!source) return null
        return <li className="reference-entry" key={id}>
          <div className="favorite-title-row">
            <div>
              {showIds && <><strong>{id}</strong>{' '}</>}
              {source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.label}</a> : source.label}
              {source.nodeIds?.map((nodeId) => <span key={nodeId}> · <KnowledgeLink id={nodeId} /></span>)}
            </div>
            <FavoriteButton kind="source" id={id} />
          </div>
        </li>
  })}</ul>
  return inline
    ? <div className="reading-sources"><h3>参考文献与来源</h3>{list}</div>
    : <details className="reading-sources"><summary>参考来源</summary>{list}</details>
}

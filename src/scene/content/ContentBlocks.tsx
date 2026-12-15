import { sources, type ContentBlock, type KnowledgeId, type LessonId } from '../../content/knowledge'
import { KnowledgeLink, LessonLink } from './FocusLinks'
import { FavoriteButton } from './ArchiveControls'

export function RichText({ value }: { value: string }) {
  return value.split(/(\*\*[^*]+\*\*|\[\[(?:KN\d+|C\d+-L\d+)\]\])/).map((part, index) => {
    if (/^\[\[KN\d+\]\]$/.test(part)) return <KnowledgeLink key={index} id={part.slice(2, -2) as KnowledgeId} />
    if (/^\[\[C\d+-L\d+\]\]$/.test(part)) return <LessonLink key={index} id={part.slice(2, -2) as LessonId} />
    return part.startsWith('**') && part.endsWith('**') ? <strong key={index}>{part.slice(2, -2)}</strong> : part
  })
}

export function ContentBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return blocks.map((block, index) => {
    switch (block.kind) {
      case 'paragraph': return <p key={index}><RichText value={block.text} /></p>
      case 'subheading': return <h4 key={index}><RichText value={block.text} /></h4>
      case 'formula': return <pre className="content-formula" key={index}><code>{block.text}</code></pre>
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

import { useRef, type ReactNode } from 'react'

export function KnowledgeSearchForm({ id, query, onQuery, onSearch, action = '搜索',
  label = '检索知识点', hideLabel = false, placeholder = '游戏要素 / Game Elements', children }: {
  id: string; query: string; onQuery: (query: string) => void; onSearch: () => void;
  action?: string; label?: string; hideLabel?: boolean; placeholder?: string; children?: ReactNode
}) {
  const composing = useRef(false)
  return <form className="knowledge-search" role="search" aria-label="知识检索" onSubmit={(event) => {
    event.preventDefault()
    if (!composing.current && query.trim()) onSearch()
  }}>
    <div className="knowledge-query">
      {!hideLabel && <label htmlFor={id}>{label}</label>}
      <input id={id} type="search" aria-label={hideLabel ? label : undefined} value={query} placeholder={placeholder || undefined}
        onCompositionStart={() => { composing.current = true }}
        onCompositionEnd={() => { composing.current = false }}
        onChange={(event) => onQuery(event.currentTarget.value)} />
      <button type="submit">{action}</button>
    </div>
    {children}
  </form>
}

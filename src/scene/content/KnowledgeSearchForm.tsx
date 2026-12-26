import { type ReactNode } from 'react'
import { SearchForm } from './SearchForm'

export function KnowledgeSearchForm({ id, query, onQuery, onSearch, action = '搜索',
  label = '检索知识点', placeholder = '游戏要素 / Game Elements', children }: {
  id: string; query: string; onQuery: (query: string) => void; onSearch: () => void;
  action?: string; label?: string; placeholder?: string; children?: ReactNode
}) {
  return <SearchForm className="knowledge-search" id={id} label={label} query={query} onQuery={onQuery}
    onSearch={onSearch} actionLabel={action} placeholder={placeholder} trailing={<button type="submit">{action}</button>}>
    {children}
  </SearchForm>
}

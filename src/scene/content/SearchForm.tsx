import { useRef, type ReactNode, type RefObject } from 'react'

import { Icon } from '../../ui/Icon'
import './search.css'

export function SearchForm({ id, label, query, onQuery, onSearch, actionLabel = '搜索',
  placeholder, trailing, children, className, inputRef }: {
  id: string; label: string; query: string; onQuery: (query: string) => void; onSearch?: () => void
  actionLabel?: string; placeholder?: string; trailing?: ReactNode; children?: ReactNode
  className?: string; inputRef?: RefObject<HTMLInputElement | null>
}) {
  const composing = useRef(false)
  const localInput = useRef<HTMLInputElement>(null)
  const field = inputRef ?? localInput
  const icon = <Icon name="search" />
  return <form className={className ? `site-search-form ${className}` : 'site-search-form'} role="search" aria-label={label} onSubmit={(event) => {
    event.preventDefault()
    if (composing.current) return
    if (query.trim()) onSearch?.()
    else field.current?.focus()
  }}>
    <div className="site-search-row">
      <div className="site-search-field" data-filled={Boolean(query)}>
        {onSearch
          ? <button className="site-search-trigger" type="submit" aria-label={actionLabel} title={actionLabel}>{icon}</button>
          : <label className="site-search-trigger" htmlFor={id} aria-hidden="true">{icon}</label>}
        <label className="search-caption" htmlFor={id}>{label}</label>
        <input ref={field} id={id} type="search" aria-label={label} value={query} placeholder={placeholder}
          onCompositionStart={() => { composing.current = true }}
          onCompositionEnd={() => { composing.current = false }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (composing.current || event.nativeEvent.isComposing)) event.preventDefault()
          }}
          onChange={(event) => onQuery(event.currentTarget.value)} />
      </div>
      {trailing}
    </div>
    {children}
  </form>
}

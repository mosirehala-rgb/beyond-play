import { useRef, type CSSProperties, type ReactNode, type RefObject } from 'react'

import { Icon } from '../../ui/Icon'
import './search.css'

export function SearchForm({ id, label, query, onQuery, onSearch,
  placeholder, children, className, inputRef }: {
  id: string; label: string; query: string; onQuery: (query: string) => void; onSearch?: () => void
  placeholder?: string; children?: ReactNode
  className?: string; inputRef?: RefObject<HTMLInputElement | null>
}) {
  const composing = useRef(false)
  const localInput = useRef<HTMLInputElement>(null)
  const field = inputRef ?? localInput
  const letters = Array.from(label)
  const icon = <Icon name="search" />
  return <form className={className ? `site-search-form ${className}` : 'site-search-form'} role="search" aria-label={label} onSubmit={(event) => {
    event.preventDefault()
    if (composing.current) return
    if (query.trim()) onSearch?.()
    else field.current?.focus()
  }}>
    <div className="site-search-row">
      <div className="site-search-field" data-filled={Boolean(query)}
        style={{ '--label-width': letters.length + 'em' } as CSSProperties}>
        <label className="site-search-trigger" htmlFor={id} aria-hidden="true">{icon}</label>
        <label className="search-caption" htmlFor={id}>
          {letters.map((letter, index) => <span key={index}
            style={{ '--letter-delay': index * 24 + 'ms' } as CSSProperties}>{letter}</span>)}
        </label>
        <input ref={field} id={id} type="search" aria-label={label} value={query} placeholder={placeholder}
          onCompositionStart={() => { composing.current = true }}
          onCompositionEnd={() => { composing.current = false }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (composing.current || event.nativeEvent.isComposing)) event.preventDefault()
          }}
          onChange={(event) => onQuery(event.currentTarget.value)} />
        {query && <button className="site-search-clear" type="button" aria-label="清空搜索"
          onPointerDown={event => event.preventDefault()}
          onClick={() => { onQuery(''); field.current?.focus({ preventScroll: true }) }}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5L19 19M5 19L19 5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </button>}
      </div>
    </div>
    {children}
  </form>
}

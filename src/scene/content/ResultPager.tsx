import { Icon } from '../../ui/Icon'

export function paginate<T>(items: readonly T[], page: number, size: number) {
  const total = Math.max(1, Math.ceil(items.length / size))
  const current = Math.max(1, Math.min(page, total))
  const start = (current - 1) * size
  return { current, total, start, items: items.slice(start, start + size) }
}

export function ResultPager({ label, current, total, onPage, className = '' }: {
  label: string; current: number; total: number; onPage: (page: number) => void; className?: string
}) {
  if (total <= 1) return null
  function jump(field: HTMLInputElement) {
    const value = Number(field.value)
    const next = field.value.trim() && Number.isInteger(value) ? Math.min(total, Math.max(1, value)) : current
    field.value = String(next)
    if (next !== current) onPage(next)
  }
  return <nav aria-label={label} className={`result-pager ${className}`}>
    <button type="button" aria-label="上一页" disabled={current === 1} onClick={() => onPage(current - 1)}><Icon name="back" /></button>
    {total > 10 ? <>
      <input key={current} aria-label="跳转到页码" title="输入页码，按回车跳转" inputMode="numeric" defaultValue={current}
        onFocus={event => event.currentTarget.select()}
        onKeyDown={event => {
          if (event.key === 'Enter') { event.preventDefault(); jump(event.currentTarget) }
          if (event.key === 'Escape') { event.stopPropagation(); event.currentTarget.value = String(current) }
        }}
        onBlur={event => { event.currentTarget.value = String(current) }} />
      <span aria-live="polite"><span className="pager-current">{current}</span> / {total}</span>
    </> : <span aria-live="polite">{current} / {total}</span>}
    <button type="button" aria-label="下一页" disabled={current === total} onClick={() => onPage(current + 1)}><Icon name="arrow" /></button>
  </nav>
}

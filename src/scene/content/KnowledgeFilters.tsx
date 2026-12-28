import { useLayoutEffect, useRef } from 'react'
import { knowledgeDomains, modulesByDomain } from '../../content/knowledge'
import { FilterRow } from './FilterRow'

const domains = knowledgeDomains.map(value => ({ value, label: value }))

export function KnowledgeFilters({ label, domain, module, onDomain, onModule }: {
  label: string; domain: string; module: string
  onDomain: (value: string) => void; onModule: (value: string) => void
}) {
  const group = useRef<HTMLDivElement>(null)
  const modules = modulesByDomain.get(domain)
  const reveal = useRef(false)

  useLayoutEffect(() => {
    const node = group.current
    if (!node || !reveal.current) return
    reveal.current = false
    // Reveal the child without moving the results or scrolling past its parent.
    const pane = node.parentElement
    if (!pane || !domain || pane.scrollHeight <= pane.clientHeight) return
    const bounds = node.getBoundingClientRect()
    const viewport = pane.getBoundingClientRect()
    const delta = Math.min(bounds.top - viewport.top, bounds.bottom - viewport.bottom)
    if (delta > 0) {
      pane.scrollBy({
        top: Math.ceil(delta),
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
    }
  }, [domain])

  return <div className="knowledge-filters" ref={group}>
    <FilterRow label={label} value={domain} options={domains} onChange={value => {
      reveal.current = domain !== value
      onDomain(value)
    }} />
    {modules && <div className="module-filters" key={domain}>
      <FilterRow label="知识模块" value={module} onChange={onModule}
        options={modules.map((value, index) => ({ value, label: value, iconKey: index + 1 }))} />
    </div>}
  </div>
}

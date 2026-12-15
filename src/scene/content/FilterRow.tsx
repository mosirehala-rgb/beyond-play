import type { KeyboardEvent } from 'react'

type Option = { value: string; label: string }

export function FilterRow({ label, options, value, onChange, all = '全部', scroll = false }: {
  label: string; options: readonly Option[]; value: string; onChange: (value: string) => void;
  all?: string | false; scroll?: boolean
}) {
  const active = options.some((option) => option.value === value) ? value : all ? '' : options[0]?.value

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const { key } = event
    if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'Home' && key !== 'End') return
    const buttons = Array.from(event.currentTarget.querySelectorAll('button'))
    const current = buttons.indexOf(event.target as HTMLButtonElement)
    if (current === -1) return
    const next = key === 'Home' ? 0 : key === 'End' ? buttons.length - 1
      : (current + (key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length
    event.preventDefault()
    buttons[next].focus()
    buttons[next].click()
  }

  return <div className="filter-row" role="group" aria-label={label} data-scroll={scroll}>
    <span className="filter-row-label" aria-hidden="true">{label}</span>
    <div className="filter-options" onKeyDown={navigate}>
      {all && <button type="button" tabIndex={active === '' ? 0 : -1} aria-pressed={!value} onClick={() => onChange('')}>{all}</button>}
      {options.map((option) => <button type="button" key={option.value} aria-pressed={value === option.value}
        tabIndex={active === option.value ? 0 : -1}
        onClick={() => onChange(option.value)}>{option.label}</button>)}
    </div>
  </div>
}

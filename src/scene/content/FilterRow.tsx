import type { KeyboardEvent } from 'react'
import { useLayoutMotion } from '../../ui/useLayoutMotion'
import { Icon, type IconName } from '../../ui/Icon'

const domains: Record<string, IconName> = {
  游戏基础认知: 'blocks', 游戏机制与玩法: 'mechanics',
  玩家心理与行为: 'psych', 游戏体验设计: 'experience', 游戏设计实践: 'design',
  游戏化与严肃游戏: 'gamify', '游戏文化、社会与产业': 'culture',
}

type Option = { value: string; label: string; count?: number }

export function FilterRow({ label, options, value, onChange, all = '全部', scroll = false }: {
  label: string; options: readonly Option[]; value: string; onChange: (value: string) => void;
  all?: string | false; scroll?: boolean
}) {
  const list = useLayoutMotion<HTMLDivElement>()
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
    <div ref={list} className="filter-options" onKeyDown={navigate}>
      {all && <button type="button" tabIndex={active === '' ? 0 : -1} aria-pressed={!value} onClick={() => onChange('')}>{!value && <Icon name="check" />}{all}</button>}
      {options.map((option) => <button type="button" key={option.value} aria-pressed={value === option.value}
        tabIndex={active === option.value ? 0 : -1}
        onClick={() => onChange(option.value)}>
        {domains[option.value] && <Icon name={domains[option.value]} />}
        {value === option.value && option.count === undefined && !domains[option.value] && <Icon name="check" />}
        {option.count === undefined ? option.label : <>
          <span className="filter-option-count" aria-hidden="true">{option.count}</span>
          <span className="filter-option-label">{option.label}</span>
        </>}
      </button>)}
    </div>
  </div>
}

import { useState, type KeyboardEvent } from 'react'
import { useLayoutMotion } from '../../ui/useLayoutMotion'
import { Icon, type IconName } from '../../ui/Icon'

const filterIcons: Record<string, IconName> = {
  quiz: 'specialist', worksheet: 'design', experiment: 'lab', learned: 'book', favorite: 'heart',
  lessons: 'monitor', sources: 'reference',
  interactive: 'lab', applied: 'design', saved: 'journal', new: 'paper',
  学习导入: 'beginner', 玩家心理: 'psych',
  beginner: 'beginner', advanced: 'advanced', specialist: 'specialist',
  book: 'book', paper: 'paper', knowledge: 'knowledge', lesson: 'monitor', reference: 'reference',
  游戏基础认知: 'blocks', 游戏机制与玩法: 'mechanics',
  玩家心理与行为: 'psych', 游戏体验设计: 'experience', 游戏设计实践: 'design',
  游戏化与严肃游戏: 'gamify', '游戏文化、社会与产业': 'culture',
}

type FilterGlyph = string | number

function NumberIcon({ number }: { number: number }) {
  return <span className="filter-number" aria-hidden="true">{number}</span>
}

const tokenStep = 20

function FilterToken({ value, offset }: { value: FilterGlyph; offset: number }) {
  // Retain the outgoing glyph until its exit finishes, including rapid reselection.
  const [lastValue, setLastValue] = useState(value)
  if (value && value !== lastValue) setLastValue(value)
  return <span className="filter-slot" data-active={Boolean(value)}
    style={{ transform: 'translateX(' + offset + 'px)' }}>
    <span key={lastValue} className="filter-token">{typeof lastValue === 'number' ? <NumberIcon number={lastValue} /> : <Icon name={filterIcons[lastValue] ?? 'blocks'} />}</span>
  </span>
}

export function FilterStack({ values }: { values: FilterGlyph[] }) {
  const count = values.filter(Boolean).length
  return <span className="filter-stack" data-empty={!count} aria-hidden="true" style={{ width: count ? 28 + (count - 1) * tokenStep : 0 }}>
    {values.map((value, index) => <FilterToken key={index} value={value}
      offset={values.slice(0, index).filter(Boolean).length * tokenStep} />)}
  </span>
}

export function FilterIcon({ value, active }: { value: FilterGlyph; active: boolean }) {
  const name = typeof value === 'number' ? value : value ? filterIcons[value] : 'grid'
  if (name === undefined) return active ? <Icon name="check" /> : null
  return <span className="filter-symbol">
    {typeof name === 'number' ? <NumberIcon number={name} /> : <Icon name={name} />}
    {active && <span className="filter-tick"><Icon name="check" /></span>}
  </span>
}

type Option = { value: string; label: string; count?: number; iconKey?: FilterGlyph }

export function FilterRow({ label, options, value, onChange, all = '全部' }: {
  label: string; options: readonly Option[]; value: string; onChange: (value: string) => void;
  all?: string | false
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

  return <div className="filter-row" role="group" aria-label={label}>
    <span className="filter-row-label" aria-hidden="true">{label}</span>
    <div ref={list} className="filter-options" onKeyDown={navigate}>
      {all && <button type="button" tabIndex={active === '' ? 0 : -1} aria-pressed={!value} onClick={() => onChange('')}><FilterIcon value="" active={!value} />{all}</button>}
      {options.map((option) => <button type="button" key={option.value} aria-pressed={value === option.value}
        tabIndex={active === option.value ? 0 : -1}
        onClick={() => onChange(option.value)}>
        {option.count === undefined && <FilterIcon value={option.iconKey ?? option.value} active={value === option.value} />}
        {option.count === undefined ? option.label : <>
          <span className="filter-option-count" aria-hidden="true">{option.count}</span>
          <span className="filter-option-label">{option.label}</span>
        </>}
      </button>)}
    </div>
  </div>
}

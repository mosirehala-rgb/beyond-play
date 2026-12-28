import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { useLayoutMotion } from '../../ui/useLayoutMotion'
import { Icon, type IconName } from '../../ui/Icon'

const filterIcons: Record<string, IconName> = {
  quiz: 'specialist', worksheet: 'design', experiment: 'lab', learned: 'book', favorite: 'heart',
  lessons: 'monitor', sources: 'reference',
  interactive: 'lab', applied: 'design', saved: 'journal', new: 'paper',
  学习导入: 'beginner', 游戏基础: 'blocks', 玩家心理: 'psych',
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
  // Keep the outgoing glyph at its last position, even when clearing a whole group.
  const [last, setLast] = useState({ value, offset })
  if (value !== '' && (value !== last.value || offset !== last.offset)) setLast({ value, offset })
  const glyph = last.value
  return <span className="filter-slot" data-active={value !== ''}
    style={{ transform: 'translateX(' + last.offset + 'px)', zIndex: value === '' ? 0 : 10 - offset / tokenStep }}>
    <span key={glyph} className="filter-token">{typeof glyph === 'number' ? <NumberIcon number={glyph} /> : <Icon name={filterIcons[glyph] ?? 'blocks'} />}</span>
  </span>
}

export function FilterStack({ values }: { values: FilterGlyph[] }) {
  // Append newly selected options in click order. Chapter zero is a valid glyph.
  const [order, setOrder] = useState<FilterGlyph[]>([])
  const next = order.filter(value => values.includes(value))
  for (const value of values) if (value !== '' && !next.includes(value)) next.push(value)
  if (next.length !== order.length || next.some((value, i) => value !== order[i])) setOrder(next)
  const count = next.length
  return <span className="filter-stack" data-empty={!count} aria-hidden="true" style={{ width: count ? 28 + (count - 1) * tokenStep : 0 }}>
    {values.map((value, index) => <FilterToken key={index} value={value}
      offset={Math.max(0, next.indexOf(value)) * tokenStep} />)}
  </span>
}

function FilterIcon({ value }: { value: FilterGlyph }) {
  const name = typeof value === 'number' ? value : value ? filterIcons[value] : 'grid'
  return <span className="filter-symbol" aria-hidden="true">
    {typeof name === 'number' ? <NumberIcon number={name} /> : <Icon name={name ?? 'blocks'} />}
    <span className="filter-tick"><Icon name="check" /></span>
  </span>
}

type Option = { value: string; label: string; count?: number; iconKey?: FilterGlyph }

export function MultiChoice<T extends string>({ options, selected, onToggle, children }: {
  options: readonly T[]; selected: readonly T[]; onToggle: (value: T) => void; children?: ReactNode
}) {
  return <div className="reading-options multi-choice">
    {options.map((item, index) => <button key={item} type="button" aria-pressed={selected.includes(item)}
      onClick={() => onToggle(item)}><FilterIcon value={index + 1} />{item}</button>)}
    {children}
    <FilterStack values={options.map((item, index) => selected.includes(item) ? index + 1 : '')} />
  </div>
}

export function FilterRow({ label, options, value, onChange, all = '全部', summary }: {
  label: string; options: readonly Option[]; value: string | readonly string[]; onChange: (value: string) => void;
  all?: string | false; summary?: FilterGlyph[]
}) {
  const list = useLayoutMotion<HTMLDivElement>()
  const multiple = typeof value !== 'string'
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
    if (!multiple) buttons[next].click()
  }

  return <div className="filter-row" role="group" aria-label={label}>
    <span className="filter-row-label" aria-hidden="true">{label}{summary && <FilterStack values={summary} />}</span>
    <div ref={list} className="filter-options" onKeyDown={navigate}>
      {all && <button type="button" tabIndex={multiple || active === '' ? 0 : -1} aria-pressed={!value.length} onClick={() => onChange('')}><FilterIcon value="" />{all}</button>}
      {options.map((option) => <button type="button" key={option.value}
        aria-pressed={multiple ? value.includes(option.value) : value === option.value}
        tabIndex={multiple || active === option.value ? 0 : -1}
        onClick={() => onChange(option.value)}>
        {option.count === undefined && <FilterIcon value={option.iconKey ?? option.value} />}
        {option.count === undefined ? option.label : <>
          <span className="filter-option-count" aria-hidden="true">{option.count}</span>
          <span className="filter-option-label">{option.label}</span>
        </>}
      </button>)}
    </div>
  </div>
}

import type { CSSProperties, ComponentProps } from 'react'
import './block-range.css'

type Props = Omit<ComponentProps<'input'>, 'type' | 'min' | 'max' | 'value'> & {
  min: number
  max: number
  value: number
}

export function BlockRange({ min, max, value, ...props }: Props) {
  const fill = max > min ? (value - min) / (max - min) * 100 : 0
  return <input {...props} type="range" min={min} max={max} value={value} className="block-range"
    style={{ '--fill': fill + '%' } as CSSProperties} />
}

import type { ReactNode } from 'react'
import { sitePath } from '../../site'

export function StudyScreenHeader({ context, label, children }: {
  context?: ReactNode; label: string; children: ReactNode
}) {
  return <header className="study-screen-header">
    <span className="study-screen-brand">
      <img src={sitePath('beyond-play-logo.png')} alt="游戏之外 Beyond Play" width="1774" height="887" />
    </span>
    {context && <p className="study-screen-context">{context}</p>}
    <nav className="study-screen-nav" aria-label={label}>{children}</nav>
  </header>
}

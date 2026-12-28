import type { ReactNode } from 'react'
import { DeviceIcon } from '../../ui/Icon'
import type { MediaRoute } from '../../route'

export function StudyScreenHeader({ route, context, label, children }: {
  route: MediaRoute; context?: ReactNode; label: string; children: ReactNode
}) {
  return <header className="study-screen-header">
    <span className="study-screen-brand"><DeviceIcon route={route} />游戏之外</span>
    {context && <p className="study-screen-context">{context}</p>}
    <nav className="study-screen-nav" aria-label={label}>{children}</nav>
  </header>
}

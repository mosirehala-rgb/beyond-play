import { useEffect, useRef, useState, type ReactNode } from 'react'
import { SITE_NAME } from '../../site'
import { JournalLink } from './ArchiveControls'
import { FocusLink } from './FocusLinks'

const desktopTime = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })

export function CourseDesktop({ children }: { children: (minimize: () => void) => ReactNode }) {
  const [open, setOpen] = useState(true)
  const [time, setTime] = useState(() => desktopTime.format(new Date()))
  const shortcut = useRef<HTMLButtonElement>(null)
  const browserWindow = useRef<HTMLDivElement>(null)
  const restoreFocus = useRef(false)

  useEffect(() => {
    const update = () => setTime(desktopTime.format(new Date()))
    const timer = window.setInterval(update, 30 * 1000)
    return () => window.clearInterval(timer)
  }, [])

  function toggleWindow() {
    restoreFocus.current = !open
    setOpen(!open)
  }

  useEffect(() => {
    if (!open) shortcut.current?.focus({ preventScroll: true })
    if (open && restoreFocus.current) {
      restoreFocus.current = false
      browserWindow.current?.focus({ preventScroll: true })
    }
  }, [open])

  return <div className="course-desktop" data-window={open}>
    <div className="course-desktop-wallpaper" aria-hidden="true"><i /><i /><i /></div>
    {!open && <button type="button" className="course-desktop-shortcut" ref={shortcut} onClick={toggleWindow}>
      <span className="course-app-icon" aria-hidden="true" />学习浏览器
    </button>}
    <div ref={browserWindow} className="course-desktop-window" id="course-desktop-window" role="group"
      aria-label="学习浏览器窗口" tabIndex={-1} hidden={!open}>
      {children(toggleWindow)}
    </div>
    <div className="course-taskbar" role="group" aria-label="学习桌面任务栏">
      <div className="course-taskbar-apps">
        <button type="button" aria-label={open ? '显示桌面' : '返回学习窗口'} onClick={toggleWindow}>
          <span className="course-desktop-icon" aria-hidden="true" />
        </button>
        <button type="button" aria-label="学习浏览器" aria-controls="course-desktop-window"
          aria-pressed={open} onClick={toggleWindow}>
          <span className="course-app-icon" aria-hidden="true" />
        </button>
      </div>
      <time className="course-taskbar-time">{time}</time>
    </div>
  </div>
}

export function CourseBrowser({ anchor, lessonTitle, level, onMinimize, children }: {
  anchor: string; lessonTitle?: string; level: number; onMinimize: () => void; children: ReactNode
}) {
  return <div className="course-browser">
    <header className="course-browser-chrome">
      <div className="course-titlebar">
        <nav className="course-browser-tabs" aria-label="学习页面">
          <FocusLink route="learning" href="/learning" className="course-browser-tab" current={!anchor}>
            <span className="course-app-icon" aria-hidden="true" />关卡地图
          </FocusLink>
          {anchor && <span className="course-browser-tab" aria-current="page">{lessonTitle ?? '课程详情'}</span>}
        </nav>
        <button type="button" className="course-window-toggle" onClick={onMinimize} aria-label="最小化学习窗口" title="最小化">
          <span aria-hidden="true">−</span>
        </button>
      </div>
      <div className="course-browser-toolbar">
        {anchor && <FocusLink route="learning" href="/learning" className="course-browser-back">
          <span aria-hidden="true">←</span><span className="course-visually-hidden">返回关卡地图</span>
        </FocusLink>}
        <p className="course-browser-address"><span className="course-address-mark" aria-hidden="true" />
          {SITE_NAME} <span aria-hidden="true">/</span> {lessonTitle ? `第 ${level} 关` : '学习关卡'}</p>
        <JournalLink section="progress">手账进度</JournalLink>
      </div>
    </header>
    {children}
  </div>
}

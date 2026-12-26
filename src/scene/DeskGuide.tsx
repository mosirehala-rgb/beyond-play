import type { RefObject } from 'react'
import { DeviceIcon } from '../ui/Icon'
import './desk-guide.css'

const parts = [
  ['learning', '电脑', '按关卡学习课程，在当前页面做练习'],
  ['library', '投影仪', '搜索知识正文、书籍和论文'],
  ['graph', '软木板', '打开知识图谱，沿连线探索相关知识'],
  ['cases', '掌机', '浏览游戏案例和设计分析'],
  ['lab', '实验台', '挑选互动实验或应用练习'],
  ['journal', '手账', '查看学习进度、收藏、练习记录和成就'],
  ['gacha', '扭蛋机', '抽一张趣味知识纸条'],
] as const

export function DeskGuide({ heading, onDismiss }: {
  heading: RefObject<HTMLHeadingElement | null>
  onDismiss: () => void
}) {
  return (
    <aside className="desk-guide" id="desk-guide" aria-labelledby="desk-guide-title">
      <h2 id="desk-guide-title" tabIndex={-1} ref={heading}>桌面导览</h2>
      <dl>
        {parts.map(([route, part, description]) => (
          <div key={part}>
            <dt><DeviceIcon route={route} />{part}</dt>
            <dd>{description}</dd>
          </div>
        ))}
      </dl>
      <button type="button" onClick={onDismiss}>知道了</button>
    </aside>
  )
}

import type { ComponentType } from 'react'
import type { LessonId } from '../../../content/knowledge'
import { lessonVisuals } from '../lessonVisuals/LessonGuide'
import type { VisualState } from '../lessonVisuals/types'
import { artDescriptions } from './illustrations/mind'

const descriptions: Record<string, string> = {
  ...artDescriptions,
  'C01-L02:-1': '上排为圈、圈、空格，中排为空格、叉、空格，下排为叉、叉、圈。',
  'C06-L03:-1': '陶罐缺口的两边各有一个尖角，上下对称。三块补片分别带有圆点、菱形和三角纹。',
  'C06-L03:0': '补片的圆点和两侧的尖角断开了。',
  'C04-L01:0': '旅人站在左岸，桥面翘起，旁边有一根拉杆。',
  'C04-L07:0': '旅人经过小路牌，走向没有灯塔的岔路。',
  'C04-L05:-1': '台灯照着书，旋钮旁没有标记。',
  'C03-L04:-1': '左边的转盘两半都是 5 分，右边的转盘一半是 10 分，另一半是 0 分。',
  'C00-L01:0': '摊开的书里夹着一片叶子，旁边有花盆和抽屉。',
  'C02-L06:0': '计时器显示五秒，近处有小包裹，远处有大包裹。',
  'C05-L04:0': '六枚粮食筹码，行动卡分别写着采集加三和建设减二。',
}

type Scenes = Record<string, ComponentType<VisualState>>
const collections = import.meta.glob<Scenes>('./illustrations/*.tsx', { eager: true, import: 'default' })
const scenes: Scenes = Object.assign({}, ...Object.values(collections))

// An art key selects one still, without mounting the lesson or touching its state.
export function resolveArt(art: string) {
  const [key, frame] = art.split(':')
  const lesson = lessonVisuals.get(key as LessonId)
  const index = Number(frame)
  const Scene = lesson ? lesson.Scene : scenes[key]
  if (!Scene || !Number.isInteger(index)) return
  if (lesson && !(index === -1 ? lesson.intro : lesson.options[index])) return
  return { Scene, index, lesson }
}

export type ImageAction = { frame?: string; name: string; activate: () => void }

export function Illustration({ art, actions }: { art: string; actions?: ImageAction[] }) {
  const frame = resolveArt(art)
  if (!frame) return null
  const { Scene, index, lesson } = frame
  const label = descriptions[art]
  return <svg className="feature-art" viewBox="0 0 360 180" fill="none" stroke="#493d30" strokeWidth={2.2}
    strokeLinejoin="round" strokeLinecap="round" role={label ? 'img' : undefined}
    aria-label={label} aria-hidden={!label || undefined} data-art={art}>
    <Scene index={index} />
    {lesson && actions?.map(action => {
      const option = action.frame && resolveArt(action.frame)
      if (!option || option.lesson !== lesson) return null
      const target = lesson.options[option.index]?.target
      if (!target) return null
      const [x, y, width, height] = target
      return <rect className="lesson-target" key={action.name} x={x} y={y} width={width} height={height}
        rx="6" onClick={action.activate}><title>{action.name}</title></rect>
    })}
  </svg>
}

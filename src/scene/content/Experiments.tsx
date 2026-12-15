import type { ComponentType } from 'react'
import { getLesson, type LessonId } from '../../content/knowledge'
import { AccessibilityExercise } from './AccessibilityExercise'
import { AppliedExercise } from './AppliedExercises'
import { AudiovisualExercise } from './AudiovisualExercise'
import { ChallengeExercise } from './ChallengeExercise'
import { CoreLoopExercise } from './CoreLoopExercise'
import { EmotionExercise } from './EmotionExercise'
import { ExperienceEvidenceExercise } from './ExperienceEvidenceExercise'
import { ExperienceReportExercise } from './ExperienceReportExercise'
import { FeedbackExercise } from './FeedbackExercise'
import { FlowExercise } from './FlowExercise'
import { GuessExperiment } from './GuessExperiment'
import { InstructionExercise } from './InstructionExercise'
import { InterfaceRepairExercise } from './InterfaceRepairExercise'
import { LevelLayoutExercise } from './LevelLayoutExercise'
import { MdaPlacementExercise } from './MdaPlacementExercise'
import { MotivationExercise } from './MotivationExercise'
import { NarrativeExercise } from './NarrativeExercise'
import { PlayerNeedsExercise } from './PlayerNeedsExercise'
import { ProblemDefinitionExercise } from './ProblemDefinitionExercise'
import { ResourceFlowExercise } from './ResourceFlowExercise'
import { RiskChoiceExercise } from './RiskChoiceExercise'

export const experimentTypes = { interactive: '互动实验', applied: '应用练习' } as const
export type ExperimentType = keyof typeof experimentTypes

type ExperimentDefinition = {
  type: ExperimentType
  description: string
  title?: string
  component?: ComponentType
}

const exercises: Partial<Record<LessonId, ExperimentDefinition>> = {
  'C00-L01': {
    type: 'applied', description: '为房间寻卡任务写一个体验目标，再设计一条支持该目标的规则。',
  },
  'C00-L02': {
    type: 'applied', description: '确定一个学习目标，为三个学习单元安排顺序，并写下理由和用法。',
  },
  'C02-L01': {
    type: 'interactive', title: '猜拳计分实验', component: GuessExperiment,
    description: '与电脑猜拳，对比胜利得分和失败得分两套规则如何改变出拳的收益。',
  },
  'C02-L02': {
    type: 'interactive', title: '拼接种植循环', component: CoreLoopExercise,
    description: '从购买种子开始，依次拼出四张行动卡，组成能持续运转的种植循环。',
  },
  'C02-L03': {
    type: 'interactive', title: '比较挑战参数', component: ChallengeExercise,
    description: '调整跳跃速度或平台间距，用同一组模拟起跳点比较落地结果。',
  },
  'C02-L04': {
    type: 'interactive', title: '比较反馈方式', component: FeedbackExercise,
    description: '分别操作两版按钮，比较纯数值变化和附加确认提示时的操作感受。',
  },
  'C02-L05': {
    type: 'interactive', title: '资源流动模拟', component: ResourceFlowExercise,
    description: '调整每轮的资源产出与消耗，观察库存怎样变化、何时出现短缺。',
  },
  'C02-L06': {
    type: 'interactive', title: '方块放置与 MDA', component: MdaPlacementExercise,
    description: '在方块落地前选择空列，再改动一项规则，对照两组选择与感受。',
  },
  'C03-L01': {
    type: 'applied', title: '动机支持设计', component: MotivationExercise,
    description: '选出吸引你探索博物馆的理由，并把设计方案与它支持的心理需求配对。',
  },
  'C03-L02': {
    type: 'interactive', title: '比较新手引导', component: InstructionExercise,
    description: '用两套指令界面完成同一个标本入库任务，对比误选次数和主观负担。',
  },
  'C03-L03': {
    type: 'applied', title: '比较情绪线索', component: EmotionExercise,
    description: '阅读不同游玩情境，为每张卡选出你可能感到的情绪，再比较选择。',
  },
  'C03-L04': {
    type: 'interactive', title: '风险选择', component: RiskChoiceExercise,
    description: '试选固定得分与随机得分两种方案，比较多轮结果会怎样波动。',
  },
  'C03-L05': {
    type: 'applied', title: '玩家需求分析', component: PlayerNeedsExercise,
    description: '为同一玩家在工作日和周末的不同目标选择功能，并核对依据。',
  },
  'C03-L06': {
    type: 'interactive', title: '心流条件对照', component: FlowExercise,
    description: '在低、中、高三档难度找出字母规律，记录各档的专注程度。',
  },
  'C04-L01': {
    type: 'applied', title: '体验证据辨析', component: ExperienceEvidenceExercise,
    description: '为玩家的体验自述挑选相关设计线索和行为记录，检验解释有没有依据。',
  },
  'C04-L02': {
    type: 'interactive', title: '组织叙事线索', component: NarrativeExercise,
    description: '探索旧研究站的物件并询问值班员，对比两套布置下得知线索的顺序。',
  },
  'C04-L03': {
    type: 'interactive', title: '比较视听提示', component: AudiovisualExercise,
    description: '在两套展厅界面中找到并保存草图，对比位置、状态与视听提示。',
  },
  'C04-L04': {
    type: 'interactive', title: '搭建关卡路径', component: LevelLayoutExercise,
    description: '在网格里布置平台、障碍和地标，检查终点能否到达以及最短路线。',
  },
  'C04-L05': {
    type: 'interactive', title: '修复交互界面', component: InterfaceRepairExercise,
    description: '试用知识卡片的收藏按钮，添加确认提示或失败重试，再用模拟结果检验。',
  },
  'C04-L06': {
    type: 'interactive', title: '比较无障碍提示', component: AccessibilityExercise,
    description: '切换开门的颜色、形状、文字或声音提示，比较哪些提示能帮助判断门的状态。',
  },
  'C04-L07': {
    type: 'applied', title: '填写体验分析报告', component: ExperienceReportExercise,
    description: '根据情境、模拟观察和玩家自述填写报告，提出改进方案与验证方法。',
  },
  'C05-L01': {
    type: 'applied', title: '填写设计问题画布', component: ProblemDefinitionExercise,
    description: '根据模拟观察，把初始想法写成含用户、问题、目标和约束的设计问题。',
  },
  'C05-L02': {
    type: 'applied', description: '沿用问题画布，写出两句话的游戏概念和三条设计支柱。',
  },
  'C05-L03': {
    type: 'applied', description: '把目标、操作、核心循环、反馈和测试方法整理成一页游戏设计文档。',
  },
  'C05-L04': {
    type: 'interactive', title: '三轮营地原型', description: '在三轮里选择采集或建设，检查每轮消耗后粮食还有多少。',
  },
  'C05-L05': {
    type: 'applied', description: '为营地原型设计五分钟测试，写出任务、观察记录与理解核对问题。',
  },
  'C05-L06': {
    type: 'applied', description: '把第一版的观察整理成原因假设、第二版改动和下一步验证指标。',
  },
  'C06-L01': {
    type: 'applied', description: '为同一个博物馆分别设计游戏化参观活动和一款完整的严肃游戏。',
  },
  'C06-L02': {
    type: 'applied', description: '为缺少学习方向的新手设计三项游戏化功能，并说明每项功能的依据。',
  },
  'C06-L03': {
    type: 'applied', description: '构思一款文化遗产严肃游戏，写下现实目标、游戏目标、核心机制与评价方法。',
  },
  'C06-L04': {
    type: 'applied', description: '按 6D 框架，为帮助用户理解展品填写从项目目标到实施工具的方案。',
  },
  'C06-L05': {
    type: 'applied', title: '比较前后测数据', description: '比较两组模拟数据的成绩增量，再写出自己的评价指标、方法与局限。',
  },
  'C06-L06': {
    type: 'applied', description: '找出强制签到、降级和公开排名的问题，为受影响的用户设计替代方案。',
  },
}

export const experimentIds = (Object.keys(exercises) as LessonId[]).sort()

export function experimentForLesson(id: LessonId) {
  const exercise = exercises[id]
  if (!exercise) return undefined
  const title = exercise.title ?? getLesson(id)?.title
  return title ? { title, description: exercise.description, type: exercise.type } : undefined
}

export function CourseExperiment({ id }: { id: LessonId }) {
  const exercise = exercises[id]
  if (!exercise) return null
  const Exercise = exercise.component
  return Exercise ? <Exercise /> : <AppliedExercise id={id} />
}

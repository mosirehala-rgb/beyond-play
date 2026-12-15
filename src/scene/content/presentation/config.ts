import type { KnowledgeId } from '../../../content/knowledge'
import type { MiningRules } from './mining'

export type Diagram = {
  layout: 'sequence' | 'loop' | 'comparison'
  label: string
  steps: { key: string; title: string; caption?: string; image: string; alt: string }[]
}

type IllustratedItem = [label: string, art: string, caption: string]
type AnnotatedItem = [label: string, caption: string, art?: string]

export type Feature =
  | { kind: 'explore' | 'pair'; items: IllustratedItem[] }
  | { kind: 'choice'; options: AnnotatedItem[]; answer?: number; art?: string }
  | { kind: 'sort'; labels: string[]; rounds: [prompt: string, answer: number, reason: string][]; art?: string }
  | { kind: 'table'; headers: string[]; rows: string[][]; art?: string }
  | { kind: 'trail'; steps: AnnotatedItem[]; art?: string }
  | { kind: 'bars'; unit: string; values: [label: string, value: number][]; caption: string; max?: number }
  | { kind: 'reveal'; items: [prompt: string, detail: string][]; art?: string }
  | { kind: 'lab'; model: 'dice' | 'stock' | 'race' | 'feedback' | 'growth' | 'balance' | 'level' | 'memory' }

export type Presentation = {
  id: KnowledgeId
  question?: string
  explanation?: string
  diagram?: Diagram
  feature?: Feature
  experiment?: { type: 'mining' } & MiningRules
  takeaway?: string
  collapseBody?: boolean
}

// Keep visual batches separate from the manuscripts used by courses, search and the graph.
const batches = import.meta.glob<Presentation[]>('../../../content/presentations/*.json', {
  import: 'default', eager: true,
})
const presentations = new Map(Object.values(batches).flat().map((entry) => [entry.id, entry]))

export const getPresentation = (id: KnowledgeId) => presentations.get(id)

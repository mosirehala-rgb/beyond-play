import type { ReactNode } from 'react'
import { RichText } from '../ContentBlocks'
import { KnowledgeDiagram } from './KnowledgeDiagram'
import { MiningExperiment } from './MiningExperiment'
import { KnowledgeFeature } from './KnowledgeFeature'
import type { Presentation } from './config'

export function KnowledgePresentation({ config, children }: { config: Presentation; children: ReactNode }) {
  const { question, explanation, diagram, experiment, feature, takeaway, collapseBody } = config
  return <>
    {question && <p className="presentation-question"><RichText value={question} /></p>}
    {explanation && <p className="reading-lead"><RichText value={explanation} /></p>}
    {feature && <KnowledgeFeature key={config.id} feature={feature} title={question} />}
    {experiment?.type === 'mining'
      ? <MiningExperiment key={config.id} rules={experiment} diagram={diagram} />
      : diagram && <KnowledgeDiagram diagram={diagram} />}
    {takeaway && <p className="presentation-takeaway"><RichText value={takeaway} /></p>}
    {collapseBody ? <details className="presentation-reading">
      <summary>深入阅读 · 完整正文、理论来源与参考文献</summary>
      {children}
    </details> : children}
  </>
}

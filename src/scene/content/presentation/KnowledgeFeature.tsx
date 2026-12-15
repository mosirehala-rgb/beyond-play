import { useState, type ReactNode } from 'react'
import type { Feature } from './config'
import { Illustration, type ImageAction } from './Illustration'
import { MechanicsLab } from './MechanicsLab'

function BesideArt({ art, actions, children }: { art?: string; actions?: ImageAction[]; children: ReactNode }) {
  return art
    ? <div className="feature-split"><Illustration art={art} actions={actions} /><div>{children}</div></div>
    : children
}

function Explore({ items }: Extract<Feature, { items: [string, string, string][] }>) {
  const [selected, select] = useState(0)
  const [label, art, caption] = items[selected]
  return <BesideArt art={art}>
    <div className="reading-options">
      {items.map(([name], i) => <button key={name} type="button" aria-pressed={i === selected}
        onClick={() => select(i)}>{name}</button>)}
    </div>
    <p className="feature-result" role="status" aria-label={label}>{caption}</p>
  </BesideArt>
}

function Decision({ art, options, answer }: Extract<Feature, { kind: 'choice' }>) {
  const [selected, select] = useState(-1)
  const current = options[selected]
  const picture = current?.[2] ?? art
  const result = answer === undefined ? '' : selected === answer ? '选对了。' : '再想想。'
  const actions = art?.endsWith(':-1') ? options.map(([name, , frame], i) =>
    ({ name, frame, activate: () => select(i) })) : undefined
  return <BesideArt art={picture} actions={actions}>
    <div className="reading-options">
      {options.map(([name], i) => <button key={name} type="button" aria-pressed={i === selected}
        onClick={() => select(i)}>{name}</button>)}
    </div>
    <div className="feature-result" role="status" aria-atomic="true">
      {current ? <><strong>{result}</strong>{current[1]}</> : answer === undefined ? '选一种做法，看看会发生什么。' : '选出最合适的一项。'}
    </div>
    {current && <button type="button" className="feature-reset" onClick={() => select(-1)}>重新选择</button>}
  </BesideArt>
}

function SortGame({ art, labels, rounds }: Extract<Feature, { kind: 'sort' }>) {
  const [round, setRound] = useState(0)
  const [choice, choose] = useState(-1)
  const [prompt, answer, reason] = rounds[round]
  const solved = answer === choice
  const finished = solved && round === rounds.length - 1
  return <BesideArt art={art}>
    <div className="feature-turn" aria-live="polite">
      <span>{round + 1} / {rounds.length}</span><strong>{prompt}</strong>
    </div>
    <div className="reading-options">
      {labels.map((label, i) => <button type="button" key={label} disabled={solved && i !== choice}
        aria-pressed={choice === i} onClick={() => choose(i)}>{label}</button>)}
    </div>
    <div role="status" className="feature-result" aria-atomic="true">
      {choice < 0 ? '选择这句话所属的类别。' : solved
        ? <><strong>{finished ? '全部完成。' : '选对了。'}</strong>{reason}</>
        : <>再试一次。{reason}</>}
    </div>
    {solved && !finished && <button type="button" className="feature-next" onClick={() => {
      choose(-1)
      setRound(round + 1)
    }}>下一题</button>}
    {finished && <dl className="feature-review">{rounds.map(([text, correct]) =>
      <div key={text}><dt>{labels[correct]}</dt><dd>{text}</dd></div>)}</dl>}
    <button type="button" className="feature-reset" disabled={round === 0 && choice < 0}
      onClick={() => { setRound(0); choose(-1) }}>{finished ? '再玩一次' : '重新开始'}</button>
  </BesideArt>
}

function FeatureBody({ data }: { data: Feature }) {
  switch (data.kind) {
    case 'pair':
      return <div className="feature-pair">{data.items.map(([title, art, caption]) =>
        <figure key={title}>
          <Illustration art={art} />
          <figcaption><strong>{title}</strong>{caption}</figcaption>
        </figure>)}</div>
    case 'explore':
      return <Explore {...data} />
    case 'choice':
      return <Decision {...data} />
    case 'sort':
      return <SortGame {...data} />
    case 'reveal':
      return <BesideArt art={data.art}>
        {data.items.map(([question, detail]) =>
          <details key={question} className="feature-reveal"><summary>{question}</summary><p>{detail}</p></details>)}
      </BesideArt>
    case 'table':
      return <BesideArt art={data.art}>
        <table className="feature-table">
          <thead><tr>{data.headers.map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead>
          <tbody>{data.rows.map(([term, ...values], index) => <tr key={index}>
            <th scope="row">{term}</th>{values.map((cell, i) => <td key={i}>{cell}</td>)}
          </tr>)}</tbody>
        </table>
      </BesideArt>
    case 'trail':
      return <BesideArt art={data.art}>
        <ol className="feature-trail" data-illustrated={data.steps.some(step => step[2]) || undefined}>
          {data.steps.map(([label, caption, art]) => <li key={label}>
            {art && <Illustration art={art} />}
            <strong>{label}</strong><span>{caption}</span>
          </li>)}
        </ol>
      </BesideArt>
    case 'bars': {
      const max = data.max ?? Math.max(...data.values.map(([, value]) => value), 1)
      return <figure className="feature-bars">
        <figcaption>{data.caption}</figcaption>
        {data.values.map(([label, value]) => <div key={label}>
          <span>{label}</span>
          <div aria-hidden="true"><span style={{ width: (value / max * 100) + '%' }} /></div>
          <strong>{value}{data.unit}</strong>
        </div>)}
      </figure>
    }
    case 'lab':
      return <MechanicsLab model={data.model} />
  }
}

export function KnowledgeFeature({ feature, title }: { feature: Feature; title?: string }) {
  return <section className="knowledge-feature" data-kind={feature.kind} aria-label={title}>
    <FeatureBody data={feature} />
  </section>
}

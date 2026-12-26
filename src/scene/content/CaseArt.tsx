import { imagesForBlock, type designCases, type getCaseStudy } from '../../content/cases'
import type { CaseImageData } from '../../content/caseImages'
import type { ContentBlock } from '../../content/knowledge'
import { sitePath } from '../../site'
import { ContentBlocks } from './ContentBlocks'

type Study = NonNullable<ReturnType<typeof getCaseStudy>> & Partial<Pick<typeof designCases[number], 'extraIllustrations'>>

export function CaseImage({ image, decorative = false }: {
  image?: CaseImageData; decorative?: boolean
}) {
  if (!image) return null
  return <img className="case-image" src={sitePath(image.src)} alt={decorative ? '' : image.alt}
    loading="lazy" decoding="async" />
}

export function CasePhoto({ image }: { image?: CaseImageData }) {
  if (!image) return null
  return <figure className="case-photo">
    <a href={image.url} target="_blank" rel="noreferrer"
      aria-label={`在新窗口打开${image.game}的${image.url === image.source ? '出处' : '图片来源'}`}>
      <CaseImage image={image} />
    </a>
    <figcaption>
      {image.reference ? '参考画面 · ' : image.kind ? image.kind + ' · ' : '游戏画面 · '}{image.game}
      {' · '}<a href={image.source} target="_blank" rel="noreferrer">{image.credit}</a>
      {image.license && <span> · {image.license}</span>}
    </figcaption>
  </figure>
}

export function CaseBlocks({ blocks, study, analysis = false }: {
  blocks: ContentBlock[]; study?: Study; analysis?: boolean
}) {
  const galleries = new Map<number, CaseImageData[]>()
  const byBlock = blocks.map(block => imagesForBlock(block) ?? (block === study?.illustrationBlock ? study.images : undefined)
    ?? study?.extraIllustrations?.find(item => item.block === block)?.images)
  const subjectImages = study?.images ?? []
  const hasIndividualPhotos = byBlock.some(images => images?.length && images.length < subjectImages.length)
  if (analysis && subjectImages.length && !hasIndividualPhotos) galleries.set(0, subjectImages)
  byBlock.forEach((images, index) => {
    if (!images?.length) return
    if (analysis && images.length === subjectImages.length && images.every((img, at) => img.src === subjectImages[at].src)) return
    const offset = analysis && index > 0 && blocks[index - 1].kind === 'subheading' ? index - 1 : index
    galleries.set(offset, images)
  })
  if (analysis && subjectImages.length) {
    const shown = new Set([...galleries.values()].flat().map(image => image.src))
    const missing = subjectImages.filter(image => !shown.has(image.src))
    if (missing.length) galleries.set(0, [...missing, ...galleries.get(0) ?? []])
  }
  if (!galleries.size) return <ContentBlocks blocks={blocks} />
  const offsets = [...galleries.keys()].sort((a, b) => a - b)
  return <>
    <ContentBlocks blocks={blocks.slice(0, offsets[0])} />
    {offsets.map((offset, index) => {
      const segment = blocks.slice(offset, offsets[index + 1] ?? blocks.length)
      const photos = galleries.get(offset) ?? []
      const lead = segment[0]?.kind === 'subheading' ? 2 : 1
      const paired = !analysis && photos.length === 1 && segment[lead - 1]?.kind === 'paragraph'
      const gallery = <div className="case-gallery">{photos.map(image => <CasePhoto key={image.src} image={image} />)}</div>
      return <div className="case-story" key={offset}>
        {paired ? <div className="case-story-pair">{gallery}
          <div className="case-story-description"><ContentBlocks blocks={segment.slice(0, lead)} /></div>
        </div> : gallery}
        <ContentBlocks blocks={paired ? segment.slice(lead) : segment} />
      </div>
    })}
  </>
}

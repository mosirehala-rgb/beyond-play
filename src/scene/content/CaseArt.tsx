import { imagesForBlock, type designCases } from '../../content/cases'
import type { CaseImageData } from '../../content/caseImages'
import type { ContentBlock } from '../../content/knowledge'
import { sitePath } from '../../site'
import { ContentBlocks } from './ContentBlocks'

type Study = (typeof designCases)[number]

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
  const byBlock = blocks.map(block => imagesForBlock(block) ?? (block === study?.illustrationBlock ? study.images : undefined))
  const subjectImages = study?.images ?? []
  const hasIndividualPhotos = byBlock.some(images => images?.length && images.length < subjectImages.length)
  if (analysis && subjectImages.length && !hasIndividualPhotos) galleries.set(0, subjectImages)
  byBlock.forEach((images, index) => {
    if (!images?.length) return
    if (analysis && images.length === subjectImages.length && images.every((img, at) => img.src === subjectImages[at].src)) return
    const offset = analysis && index > 0 && blocks[index - 1].kind === 'subheading' ? index - 1 : index
    galleries.set(offset, images)
  })
  if (!galleries.size) return <ContentBlocks blocks={blocks} />
  const offsets = [...galleries.keys()].sort((a, b) => a - b)
  return <>
    <ContentBlocks blocks={blocks.slice(0, offsets[0])} />
    {offsets.map((offset, index) => (
      <div className="case-story" key={offset}>
        <div className="case-gallery">{galleries.get(offset)?.map(image => <CasePhoto key={image.src} image={image} />)}</div>
        <ContentBlocks blocks={blocks.slice(offset, offsets[index + 1] ?? blocks.length)} />
      </div>
    ))}
  </>
}

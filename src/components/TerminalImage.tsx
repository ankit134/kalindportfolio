import type { TerminalImage as TerminalImageType } from '../content/types'

interface TerminalImageProps {
  image: TerminalImageType
}

export function TerminalImage({ image }: TerminalImageProps) {
  return (
    <figure className="terminal-image">
      <div className="terminal-image__frame">
        <img src={image.src} alt={image.alt} loading="lazy" decoding="async" />
      </div>
      {image.caption ? (
        <figcaption className="terminal-image__caption">
          <span className="token token--dim">{image.caption}</span>
        </figcaption>
      ) : null}
    </figure>
  )
}

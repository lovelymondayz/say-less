import { useEffect, useRef } from 'react'
import { Segment, sentenceSize } from '../lib/sentence'

interface Props {
  text: string
  segments: Segment[] | null
}

/** The user's own sentence. Each underlined part leads to the song found for it. */
export default function Sentence({ text, segments }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)

  // The view changed without a page load: tell keyboard and screen reader users.
  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus()
  }, [])

  const goTo = (track: number) => (e: React.MouseEvent) => {
    // No hash in the address: App reads every history change as "back".
    e.preventDefault()
    const song = document.getElementById(`song-${track + 1}`)
    song?.scrollIntoView({ block: 'center' })
    song?.focus({ preventScroll: true })
  }

  return (
    <h1
      ref={heading}
      tabIndex={-1}
      className={`max-w-4xl break-words font-display outline-none ${sentenceSize(text)}`}
    >
      {segments
        ? segments.map((segment, i) => (
            <span key={i}>
              {i > 0 && ' '}
              <a
                href={`#song-${segment.tracks[0] + 1}`}
                onClick={goTo(segment.tracks[0])}
                className="underline decoration-primary decoration-2 underline-offset-8 transition-colors duration-fast hover:text-primary"
              >
                {segment.text}
              </a>
              <span aria-hidden="true" className="ml-1 align-super font-sans text-sm font-semibold text-primary">
                {segment.tracks.map((t) => t + 1).join(', ')}
              </span>
            </span>
          ))
        : text}
    </h1>
  )
}

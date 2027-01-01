import { useRef, useState } from 'react'
import { ExternalLink, Music, Shuffle } from 'lucide-react'
import { searchTrack, whyFailed } from '../lib/api'
import { matchTypeOf } from '../lib/sentence'
import { Track } from '../lib/types'

interface Props {
  track: Track
  index: number
  /** The part of the sentence this song stands for, as typed. */
  phrase: string
  /** Without it the row is read-only, as on a shared page. */
  onReplace?: (track: Track) => void
}

const MATCH: Record<Track['match_type'], string> = {
  exact: 'exact title',
  phrase: 'close title',
  partial: 'loose match',
  semantic: 'interpretation',
  word: 'one word',
}

const MAX_OTHERS = 5

function Cover({ url, className }: { url: string; className: string }) {
  return url ? (
    <img src={url} alt="" loading="lazy" className={`shrink-0 rounded-md bg-surface-alt object-cover ${className}`} />
  ) : (
    <span className={`flex shrink-0 items-center justify-center rounded-md bg-surface-alt text-text-muted ${className}`}>
      <Music size={20} strokeWidth={1.5} aria-hidden="true" />
    </span>
  )
}

export default function TrackCard({ track, index, phrase, onReplace }: Props) {
  const [open, setOpen] = useState(false)
  const [others, setOthers] = useState<Track[] | 'loading'>('loading')
  const [problem, setProblem] = useState('')
  const swapButton = useRef<HTMLButtonElement>(null)

  const handleSwap = async () => {
    if (open) {
      setOpen(false)
      return
    }
    setOpen(true)
    setOthers('loading')
    setProblem('')
    try {
      const found = await searchTrack(track.matched_phrase)
      setOthers(
        found
          .filter((t) => t.id !== track.id)
          .slice(0, MAX_OTHERS)
          .map((t) => ({
            ...t,
            matched_phrase: track.matched_phrase,
            match_type: matchTypeOf(track.matched_phrase, t.title),
          })),
      )
    } catch (err) {
      setProblem(whyFailed(err, 'The search did not finish. Close this and try again.'))
    }
  }

  const choose = (other: Track) => {
    onReplace?.(other)
    setOpen(false)
    swapButton.current?.focus()
  }

  return (
    <li
      id={`song-${index + 1}`}
      tabIndex={-1}
      className="border-b border-border py-4 outline-none transition-colors duration-base focus:bg-surface"
    >
      <div className="flex items-start gap-3 md:gap-6">
        <span aria-hidden="true" className="w-6 shrink-0 pt-1 text-right font-semibold tabular-nums text-primary">
          {index + 1}
        </span>
        <Cover url={track.image_url} className="h-14 w-14 md:h-16 md:w-16" />
        <div className="min-w-0 flex-1 md:flex md:items-start md:gap-6">
          <div className="min-w-0 flex-1">
            <h3 className="break-words font-display text-xl md:text-2xl">{track.title}</h3>
            <p className="break-words text-sm">{track.artist}</p>
            <p className="mt-1 break-words text-sm text-text-muted">
              for "{phrase}", {MATCH[track.match_type] ?? MATCH.partial}
            </p>
          </div>
          <div className="-ml-3 mt-1 flex flex-wrap md:ml-0 md:mt-0">
            <a
              href={`https://open.spotify.com/track/${encodeURIComponent(track.id)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${track.title} in Spotify`}
              className="btn-row"
            >
              <ExternalLink size={20} strokeWidth={1.5} aria-hidden="true" />
              Spotify
            </a>
            {onReplace && (
              <button
                ref={swapButton}
                type="button"
                onClick={handleSwap}
                aria-expanded={open}
                aria-label={`Swap ${track.title}`}
                className="btn-row"
              >
                <Shuffle size={20} strokeWidth={1.5} aria-hidden="true" />
                Swap
              </button>
            )}
          </div>
        </div>
      </div>

      {open && (
        <div className="mt-3 rounded-lg bg-surface-alt p-2 md:ml-12" aria-live="polite">
          {problem ? (
            <p className="p-2 text-sm">{problem}</p>
          ) : others === 'loading' ? (
            <p className="p-2 text-sm">Looking for other songs</p>
          ) : others.length === 0 ? (
            <p className="p-2 text-sm">Spotify has no other song for "{phrase}".</p>
          ) : (
            <ul aria-label={`Other songs for "${phrase}"`}>
              {others.map((other) => (
                <li key={other.id}>
                  <button
                    type="button"
                    onClick={() => choose(other)}
                    className="flex min-h-14 w-full items-center gap-3 rounded-md p-2 text-left transition-colors duration-fast hover:bg-surface"
                  >
                    <Cover url={other.image_url} className="h-10 w-10" />
                    <span className="min-w-0">
                      <span className="block break-words font-semibold">{other.title}</span>
                      <span className="block break-words text-sm text-text-muted">{other.artist}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </li>
  )
}

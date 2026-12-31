import { Segment } from '../lib/sentence'
import { Track } from '../lib/types'
import TrackCard from './TrackCard'

interface Props {
  tracks: Track[]
  segments: Segment[] | null
  onReplace?: (index: number, track: Track) => void
}

export default function TrackList({ tracks, segments, onReplace }: Props) {
  return (
    <ol className="mt-4 animate-enter border-t border-border">
      {tracks.map((track, i) => {
        // A phrase that shares a word with its neighbour shows as the backend sent it.
        const own = segments?.find((s) => s.tracks.length === 1 && s.tracks[0] === i)
        return (
          <TrackCard
            key={i}
            track={track}
            index={i}
            phrase={own?.text ?? track.matched_phrase.toLowerCase()}
            onReplace={onReplace && ((t) => onReplace(i, t))}
          />
        )
      })}
    </ol>
  )
}

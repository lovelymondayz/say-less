import { useState } from 'react'
import { regeneratePlaylist, saveShare, spotifyLogin, whyFailed } from '../lib/api'
import { copyText, songList } from '../lib/copy'
import { MODES } from '../lib/modes'
import { coverageOf, cutSentence } from '../lib/sentence'
import { toast } from '../lib/toast'
import { GenerateResult, Track } from '../lib/types'
import Page from './Page'
import Sentence from './Sentence'
import TrackList from './TrackList'

interface Props {
  result: GenerateResult
  onReset: () => void
  onShared: (id: string) => void
}

export default function Results({ result, onReset, onShared }: Props) {
  const [current, setCurrent] = useState(result)
  const [saving, setSaving] = useState(false)
  const [regening, setRegening] = useState('')
  // Counts the searches, so that each new list enters once and a swap does not.
  const [round, setRound] = useState(0)
  const [showSpotify, setShowSpotify] = useState(false)

  const { original_text: sentence, tracks } = current
  const segments = cutSentence(sentence, tracks)
  const coverage = coverageOf(current.normalized_text, tracks)

  const handleShare = async () => {
    setSaving(true)
    try {
      const { share_id } = await saveShare({ ...current, coverage })
      onShared(share_id)
    } catch {
      toast.error('The link was not made. Try again.')
      setSaving(false)
    }
  }

  const handleRegenerate = async (mode: string) => {
    if (regening) return
    setRegening(mode)
    try {
      setCurrent(await regeneratePlaylist(sentence, mode))
      setRound((n) => n + 1)
    } catch (err) {
      toast.error(whyFailed(err, 'The search did not finish. Try again.'))
    } finally {
      setRegening('')
    }
  }

  const handleReplace = (index: number, track: Track) =>
    setCurrent({ ...current, tracks: tracks.map((t, i) => (i === index ? track : t)) })

  const handleSpotifyLogin = async () => {
    try {
      window.location.href = await spotifyLogin()
    } catch {
      toast.error('Spotify sign-in did not open. Try again.')
    }
  }

  const modeSwitch = (
    <section aria-labelledby="modes" className="mt-12">
      <h2 id="modes" className="text-lg font-semibold">
        Search again
      </h2>
      <div className="mt-3 grid gap-2 md:grid-cols-3 md:gap-4">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => handleRegenerate(m.id)}
            aria-pressed={current.mode === m.id}
            className="rounded-lg border border-border p-4 text-left transition-colors duration-fast hover:bg-surface aria-pressed:border-primary aria-pressed:bg-surface"
          >
            <span className="block font-semibold">{regening === m.id ? 'Searching' : m.label}</span>
            <span className="block text-sm text-text-muted">{m.desc}</span>
          </button>
        ))}
      </div>
    </section>
  )

  return (
    <Page onHome={onReset}>
      <Sentence text={sentence} segments={segments} />

      {tracks.length === 0 ? (
        <>
          <p className="mt-8 text-lg font-semibold">No song titles matched</p>
          <p className="mt-1 max-w-prose text-text-muted">
            Try fewer or more common words. If a simple sentence finds nothing either, Spotify search may not be
            answering.
          </p>
          <button onClick={onReset} className="btn btn-primary mt-6 w-full sm:w-auto">
            Type another sentence
          </button>
        </>
      ) : (
        <>
          <p role="status" className="mt-8 text-text-muted">
            {tracks.length === 1 ? '1 song' : `${tracks.length} songs`}. {Math.round(coverage)}% of your words are in{' '}
            {tracks.length === 1 ? 'its title' : 'their titles'}.
          </p>
          <TrackList key={round} tracks={tracks} segments={segments} onReplace={handleReplace} />

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button onClick={handleShare} disabled={saving} className="btn btn-primary">
              {saving ? 'Making the link' : 'Make a share link'}
            </button>
            <button onClick={() => copyText(songList(sentence, tracks), 'Song list copied')} className="btn btn-outline">
              Copy song list
            </button>
            <button onClick={() => setShowSpotify(!showSpotify)} aria-expanded={showSpotify} className="btn btn-outline">
              Save to Spotify
            </button>
            <button onClick={onReset} className="btn btn-outline">
              Type another sentence
            </button>
          </div>
          <p className="mt-3 text-sm text-text-muted">
            Anyone with the share link can read your sentence and see the songs.
          </p>

          {showSpotify && (
            <div className="mt-6 max-w-2xl rounded-xl border border-border bg-surface p-6">
              <h2 className="text-lg font-semibold">Saving to Spotify is not finished yet</h2>
              <p className="mt-2 text-text-muted">
                You can sign in, but Spotify does not bring you back to this page, so we can't save the playlist for
                you. For now, open the songs one by one or copy the song list.
              </p>
              <button onClick={handleSpotifyLogin} className="btn btn-outline mt-4">
                Sign in to Spotify
              </button>
            </div>
          )}

          {current.caption && (
            <section aria-labelledby="caption" className="mt-12">
              <h2 id="caption" className="text-lg font-semibold">
                A caption for your post
              </h2>
              <p className="mt-2 font-display text-xl">{current.caption}</p>
              <button onClick={() => copyText(current.caption, 'Caption copied')} className="btn btn-outline mt-3">
                Copy caption
              </button>
            </section>
          )}
        </>
      )}

      {modeSwitch}
    </Page>
  )
}

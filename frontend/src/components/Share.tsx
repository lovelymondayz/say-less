import { useEffect, useState } from 'react'
import { getShare } from '../lib/api'
import { copyText } from '../lib/copy'
import { cutSentence } from '../lib/sentence'
import { SharedResult } from '../lib/types'
import Page from './Page'
import Sentence from './Sentence'
import TrackList from './TrackList'

interface Props {
  shareID: string
  onReset: () => void
}

export default function Share({ shareID, onReset }: Props) {
  const [result, setResult] = useState<SharedResult | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing' | 'failed'>('loading')

  useEffect(() => {
    let current = true
    setStatus('loading')
    getShare(shareID)
      .then((data) => {
        if (!current) return
        setResult(data)
        setStatus(data ? 'ready' : 'missing')
      })
      .catch(() => current && setStatus('failed'))
    return () => {
      current = false
    }
  }, [shareID])

  if (status === 'loading') {
    return (
      <Page onHome={onReset}>
        <div role="status">
          <span className="sr-only">Loading the playlist</span>
          <div className="h-16 max-w-2xl animate-pulse rounded-md bg-surface" />
          <div className="mt-8 h-64 animate-pulse rounded-md bg-surface" />
        </div>
      </Page>
    )
  }

  if (!result) {
    return (
      <Page onHome={onReset}>
        <h1 className="font-display text-4xl">
          {status === 'missing' ? 'This link leads nowhere' : 'The playlist did not load'}
        </h1>
        <p className="mt-4 max-w-prose text-text-muted">
          {status === 'missing'
            ? 'There is no playlist at this address. Check that you copied the whole link.'
            : 'Reload the page to try again.'}
        </p>
        <button onClick={onReset} className="btn btn-primary mt-6">
          Type a sentence
        </button>
      </Page>
    )
  }

  const { original_text: sentence, tracks } = result
  const segments = cutSentence(sentence, tracks)

  return (
    <Page onHome={onReset}>
      <p className="mb-4 text-text-muted">Someone typed</p>
      <Sentence text={sentence} segments={segments} />
      <p className="mt-8 text-text-muted">
        and got {tracks.length === 1 ? '1 song' : `${tracks.length} songs`}. {Math.round(result.coverage)}% of the words
        are in {tracks.length === 1 ? 'its title' : 'their titles'}.
      </p>
      <TrackList tracks={tracks} segments={segments} />
      {result.caption && <p className="mt-8 font-display text-xl">{result.caption}</p>}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button onClick={onReset} className="btn btn-primary">
          Type your own sentence
        </button>
        <button
          onClick={() => copyText(`${window.location.origin}/s/${shareID}`, 'Link copied')}
          className="btn btn-outline"
        >
          Copy link
        </button>
      </div>
    </Page>
  )
}

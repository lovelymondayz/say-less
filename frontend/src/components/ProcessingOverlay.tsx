import { Loader2 } from 'lucide-react'
import { sentenceSize } from '../lib/sentence'
import Page from './Page'

/** Shown while the backend searches. The sentence stays where it was typed. */
export default function ProcessingOverlay({ text }: { text: string }) {
  return (
    <Page>
      <p className={`max-w-4xl break-words font-display ${sentenceSize(text)}`}>{text}</p>
      <div role="status" className="mt-8 flex items-start gap-3">
        <Loader2 size={20} strokeWidth={1.5} aria-hidden="true" className="mt-1 shrink-0 animate-spin text-primary" />
        <div>
          <p className="font-semibold">Searching Spotify for matching song titles</p>
          <p className="mt-1 text-text-muted">Long sentences take longer: we look up every phrase in them.</p>
        </div>
      </div>
    </Page>
  )
}

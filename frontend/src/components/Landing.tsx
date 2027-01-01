import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { generatePlaylist, whyFailed } from '../lib/api'
import { MODES } from '../lib/modes'
import { sentenceSize } from '../lib/sentence'
import { GenerateResult } from '../lib/types'
import Page from './Page'
import ProcessingOverlay from './ProcessingOverlay'

const EXAMPLES = [
  'I miss you',
  'I want to go home',
  'Today is a good day',
  'Please give me money',
  'I need a vacation',
  "I don't know what I'm doing with my life",
]

interface Props {
  onGenerated: (result: GenerateResult) => void
}

export default function Landing({ onGenerated }: Props) {
  const [text, setText] = useState('')
  const [mode, setMode] = useState('smart')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const field = useRef<HTMLTextAreaElement>(null)

  // The field grows with the sentence.
  useLayoutEffect(() => {
    const fit = () => {
      const el = field.current
      if (!el) return
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`
    }
    fit()
    document.fonts?.ready.then(fit)
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [text, loading])

  // The field was gone while searching: give the focus back when that failed.
  useEffect(() => {
    if (error) field.current?.focus()
  }, [error])

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!text.trim() || loading) return
    setLoading(true)
    setError('')
    try {
      onGenerated(await generatePlaylist(text.trim(), mode))
    } catch (err) {
      setError(whyFailed(err, 'The search did not finish. Try again, or try a shorter sentence.'))
      setLoading(false)
    }
  }

  if (loading) return <ProcessingOverlay text={text.trim()} />

  return (
    <Page>
      <h1 className="text-xl font-semibold md:text-2xl">Type it. We'll playlist it.</h1>
      <p className="mt-2 max-w-prose text-text-muted">
        Write one sentence. We search Spotify for songs whose titles spell it out.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 md:mt-12">
        <label htmlFor="sentence" className="text-sm font-semibold">
          Your sentence
        </label>
        <textarea
          id="sentence"
          ref={field}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value.replace(/\n/g, ' '))}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault()
              handleSubmit()
            }
          }}
          enterKeyHint="go"
          placeholder="I miss you"
          className={`mt-2 block w-full resize-none overflow-hidden border-b-2 border-border-strong bg-transparent pb-3 font-display outline-none transition-colors duration-fast placeholder:text-border-strong focus:border-primary ${sentenceSize(text)}`}
        />
        {error && (
          <p role="alert" className="mt-4 text-danger">
            {error}
          </p>
        )}

        <fieldset className="mt-8">
          <legend className="text-sm font-semibold">How close should the titles be?</legend>
          <div className="mt-2 grid gap-2 md:grid-cols-3 md:gap-4">
            {MODES.map((m) => (
              <label
                key={m.id}
                className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-4 transition-colors duration-fast hover:bg-surface has-[:checked]:border-primary has-[:checked]:bg-surface"
              >
                <input
                  type="radio"
                  name="mode"
                  value={m.id}
                  checked={mode === m.id}
                  onChange={() => setMode(m.id)}
                  className="mt-1 h-4 w-4 shrink-0 accent-primary"
                />
                <span>
                  <span className="block font-semibold">{m.label}</span>
                  <span className="block text-sm text-text-muted">{m.desc}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <button type="submit" disabled={!text.trim()} className="btn btn-primary mt-6 w-full sm:w-auto">
          Make the playlist
        </button>
      </form>

      <section aria-labelledby="examples" className="mt-16">
        <h2 id="examples" className="text-sm font-semibold">
          Nothing to say? Start with one of these
        </h2>
        <ul className="mt-2 grid md:grid-cols-2 md:gap-x-8">
          {EXAMPLES.map((ex) => (
            <li key={ex} className="border-b border-border">
              <button
                type="button"
                onClick={() => {
                  setText(ex)
                  field.current?.focus()
                }}
                className="min-h-12 w-full py-3 text-left font-display text-xl text-text-muted transition-colors duration-fast hover:text-primary"
              >
                {ex}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  )
}
